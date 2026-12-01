<?php
// ask-proxy.php — server-side AI proxy for godalone.in/quran (Quiz + Ask Bayyinah)
//
// SETUP (one time):
//   1) FREE Gemini key at  https://aistudio.google.com/apikey   (required)
//   2) FREE Groq key at    https://console.groq.com/keys        (optional — a backup brain)
//   Paste each key between the quotes on the two lines below, save, and upload this file.
//   The site works with just the Gemini key; Groq is only a safety net for busy days.

$GEMINI_API_KEY = 'REDACTED_SET_ON_SERVER';
$GROQ_API_KEY = 'REDACTED_SET_ON_SERVER';

// Models
$GEMINI_MODELS = array('gemini-flash-latest', 'gemini-3.8-flash', 'gemini-flash-lite-latest');
$GROQ_MODEL = 'openai/gpt-oss-120b';

error_reporting(0);
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); echo json_encode(array('error' => 'Use POST')); exit; }

function qq_rate_limit($bucket, $maxRequests, $windowSeconds) {
    $ip = isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : 'unknown';
    $dir = __DIR__ . '/.rl';
    if (!is_dir($dir)) { @mkdir($dir, 0700); @file_put_contents($dir . '/.htaccess', "Deny from all\n"); }
    $file = $dir . '/' . $bucket . '-' . md5($ip) . '.json';
    $now = time();
    $data = array();
    if (file_exists($file)) {
        $raw = @file_get_contents($file);
        $decoded = json_decode($raw, true);
        if (is_array($decoded)) $data = $decoded;
    }
    $data = array_values(array_filter($data, function ($t) use ($now, $windowSeconds) {
        return ($now - $t) < $windowSeconds;
    }));
    if (count($data) >= $maxRequests) { return false; }
    $data[] = $now;
    @file_put_contents($file, json_encode($data));
    return true;
}
if (!qq_rate_limit('ask-proxy', 10, 60)) {
    http_response_code(429);
    echo json_encode(array('error' => 'Too many requests. Please wait a moment and try again.'));
    exit;
}


$has_gemini = ($GEMINI_API_KEY !== '' && strpos($GEMINI_API_KEY, 'PASTE-') !== 0);
$has_groq   = ($GROQ_API_KEY !== '' && strpos($GROQ_API_KEY, 'PASTE-') !== 0);
if (!$has_gemini && !$has_groq) {
    http_response_code(500);
    echo json_encode(array('error' => 'The AI is not set up yet on this server.'));
    exit;
}

$req = json_decode(file_get_contents('php://input'), true);
if (!$req) { http_response_code(400); echo json_encode(array('error' => 'Bad request')); exit; }

$system = isset($req['system']) ? strval($req['system']) : '';
$messages = isset($req['messages']) && is_array($req['messages']) ? $req['messages'] : array();
$maxTokens = isset($req['maxTokens']) ? intval($req['maxTokens']) : 1000;
if ($maxTokens < 1 || $maxTokens > 4000) $maxTokens = 1000;

// Quiz cache support (English chapter quiz only)
$quizSurah = isset($req['quizSurah']) ? intval($req['quizSurah']) : 0;
$quizLang  = isset($req['quizLang'])  ? strval($req['quizLang'])  : '';

function qq_wp_db_credential($name) {
    static $raw = null;
    if ($raw === null) {
        $raw = @file_get_contents($_SERVER['DOCUMENT_ROOT'] . '/../wp-config.php');
        if ($raw === false) $raw = @file_get_contents(dirname(dirname($_SERVER['DOCUMENT_ROOT'])) . '/wp-config.php');
        if ($raw === false) $raw = '';
    }
    if (preg_match("/define\\(\\s*'" . preg_quote($name, '/') . "'\\s*,\\s*'([^']*)'/", $raw, $m)) {
        return $m[1];
    }
    return '';
}
function qq_wp_table_prefix() {
    static $raw = null;
    if ($raw === null) {
        $raw = @file_get_contents($_SERVER['DOCUMENT_ROOT'] . '/../wp-config.php');
        if ($raw === false) $raw = @file_get_contents(dirname(dirname($_SERVER['DOCUMENT_ROOT'])) . '/wp-config.php');
        if ($raw === false) $raw = '';
    }
    if (preg_match('/\\$table_prefix\\s*=\\s*\'([^\']*)\'/', $raw, $m)) return $m[1];
    return 'wp_';
}
function qq_get_db() {
    $host = qq_wp_db_credential('DB_HOST');
    $name = qq_wp_db_credential('DB_NAME');
    $user = qq_wp_db_credential('DB_USER');
    $pass = qq_wp_db_credential('DB_PASSWORD');
    if ($host === '' || $name === '') return null;
    $link = @mysqli_connect($host, $user, $pass, $name);
    return $link ? $link : null;
}
function qq_questions_table() { return qq_wp_table_prefix() . 'qq_questions'; }

function qq_get_cached_questions($surah, $lang) {
    $db = qq_get_db();
    if (!$db) return null;
    $table = qq_questions_table();
    $cat = 'ai-chapter:' . intval($surah) . ':' . $lang;
    $catEsc = mysqli_real_escape_string($db, $cat);
    $sql = "SELECT question, option_a, option_b, option_c, option_d, correct_option, reference FROM $table WHERE category = '$catEsc' AND active = 1 LIMIT 5";
    $res = @mysqli_query($db, $sql);
    if (!$res) { mysqli_close($db); return null; }
    $rows = array();
    while ($row = mysqli_fetch_assoc($res)) $rows[] = $row;
    mysqli_close($db);
    if (count($rows) < 5) return null;
    $out = array();
    foreach ($rows as $row) {
        $opts = array($row['option_a'], $row['option_b'], $row['option_c'], $row['option_d']);
        $ansLetter = strtoupper(strval($row['correct_option']));
        $ansIdx = strpos('ABCD', $ansLetter);
        if ($ansIdx === false) $ansIdx = 0;
        $out[] = array('q' => $row['question'], 'options' => $opts, 'a' => $ansIdx, 'ref' => $row['reference']);
    }
    return $out;
}

function qq_save_questions_to_db($surah, $lang, $questions) {
    $db = qq_get_db();
    if (!$db) return;
    $table = qq_questions_table();
    $cat = 'ai-chapter:' . intval($surah) . ':' . $lang;
    $catEsc = mysqli_real_escape_string($db, $cat);
    foreach ($questions as $qq) {
        if (!isset($qq['q']) || !isset($qq['options']) || !is_array($qq['options']) || count($qq['options']) < 3) continue;
        $opts = array_values($qq['options']);
        $a = isset($opts[0]) ? $opts[0] : '';
        $b = isset($opts[1]) ? $opts[1] : '';
        $c = isset($opts[2]) ? $opts[2] : '';
        $d = isset($opts[3]) ? $opts[3] : '';
        $aIdx = isset($qq['a']) ? intval($qq['a']) : 0;
        $correct = chr(65 + max(0, min(3, $aIdx)));
        $ref = isset($qq['ref']) ? strval($qq['ref']) : '';
        $qText = mysqli_real_escape_string($db, strval($qq['q']));
        $aEsc = mysqli_real_escape_string($db, strval($a));
        $bEsc = mysqli_real_escape_string($db, strval($b));
        $cEsc = mysqli_real_escape_string($db, strval($c));
        $dEsc = mysqli_real_escape_string($db, strval($d));
        $refEsc = mysqli_real_escape_string($db, $ref);
        $sql = "INSERT INTO $table (question, option_a, option_b, option_c, option_d, correct_option, reference, category, difficulty, active, created_at) VALUES ('$qText', '$aEsc', '$bEsc', '$cEsc', '$dEsc', '$correct', '$refEsc', '$catEsc', 'medium', 0, NOW())";
        @mysqli_query($db, $sql);
    }
    mysqli_close($db);
}

define('QQ_REMOTE_SECRET', 'REDACTED_SET_ON_SERVER');
define('QQ_REMOTE_CACHE_URL', 'https://quran.kadavulmattum.org/quiz-cache.php');
function qq_remote_check($surah, $lang) {
    $payload = json_encode(array('action' => 'check', 'surah' => $surah, 'lang' => $lang));
    $headers = "Content-Type: application/json\r\nX-QQ-Secret: " . QQ_REMOTE_SECRET . "\r\n";
    $resp = http_post_json(QQ_REMOTE_CACHE_URL, $headers, $payload, 15);
    if ($resp === false) return null;
    $d = json_decode($resp, true);
    if (isset($d['cached']) && is_array($d['cached'])) return $d['cached'];
    return null;
}
function qq_remote_save($surah, $lang, $questions) {
    $payload = json_encode(array('action' => 'save', 'surah' => $surah, 'lang' => $lang, 'questions' => $questions));
    $headers = "Content-Type: application/json\r\nX-QQ-Secret: " . QQ_REMOTE_SECRET . "\r\n";
    @http_post_json(QQ_REMOTE_CACHE_URL, $headers, $payload, 15);
}
if ($quizSurah > 0 && $quizLang !== '') {
    $cached = ($quizLang === 'ta') ? qq_remote_check($quizSurah, $quizLang) : qq_get_cached_questions($quizSurah, $quizLang);
    if ($cached !== null) {
        echo json_encode(array('text' => json_encode($cached)));
        exit;
    }
}

function http_post_json($url, $headers, $payload, $timeout) {
    $ctx = stream_context_create(array(
        'http' => array('method' => 'POST', 'header' => $headers, 'content' => $payload,
                        'timeout' => $timeout, 'ignore_errors' => true),
        'ssl'  => array('verify_peer' => false, 'verify_peer_name' => false)
    ));
    return @file_get_contents($url, false, $ctx);
}

/* ---- Bayyinah guard + answer cache (Claude, 25-11-2026) ----
   Only Bayyinah's own requests (answer / verse explain / planner) and quiz requests are accepted,
   so the AI keys cannot be used as a general chatbot. First questions are cached for 30 days. */
$qq_kind = '';
foreach (array('answer' => 'You are Bayyinah, a warm and righteous study assistant', 'explain' => 'You are Bayyinah, a warm and careful Quran study assistant', 'plan' => 'You are a retrieval planner for') as $qq_k => $qq_p) {
    if (strpos($system, $qq_p) === 0) { $qq_kind = $qq_k; break; }
}
if ($qq_kind === '' && !($quizSurah > 0 && $quizLang !== '')) {
    http_response_code(403);
    echo json_encode(array('error' => 'Bayyinah only answers Quran study questions.'));
    exit;
}
if (strlen($system) > 40000 || count($messages) > 24) {
    http_response_code(400);
    echo json_encode(array('error' => 'Request too large.'));
    exit;
}
foreach ($messages as $qq_i => $qq_m) {
    if (isset($qq_m['content']) && mb_strlen((string) $qq_m['content']) > 6000) { $messages[$qq_i]['content'] = mb_substr((string) $qq_m['content'], 0, 6000); }
}
$qq_cache_file = '';
if (($qq_kind === 'plan' || $qq_kind === 'answer') && count($messages) === 1) {
    $qq_dir = __DIR__ . '/.ai-cache';
    if (!is_dir($qq_dir)) { @mkdir($qq_dir, 0700); @file_put_contents($qq_dir . '/.htaccess', "Require all denied\n"); }
    $qq_cache_file = $qq_dir . '/' . sha1($qq_kind . '|' . $system . '|' . json_encode($messages) . '|' . $maxTokens) . '.txt';
    if (is_file($qq_cache_file) && (time() - filemtime($qq_cache_file)) < 30 * 86400) {
        $qq_hit = @file_get_contents($qq_cache_file);
        if ($qq_hit !== false && $qq_hit !== '') { echo json_encode(array('text' => $qq_hit, 'cached' => true)); exit; }
    }
}
if (!qq_rate_limit('ask-day', 160, 86400)) {
    http_response_code(429);
    echo json_encode(array('error' => 'Daily limit reached. Please come back tomorrow, Insha Allah.'));
    exit;
}
if ($qq_kind === 'plan') { $GEMINI_MODELS = array('gemini-flash-lite-latest', 'gemini-flash-latest'); }

$text = '';
$last_err = 'AI unavailable';

// ── PRIMARY: Gemini ──
if ($has_gemini) {
    $contents = array();
    foreach ($messages as $m) {
        $role = (isset($m['role']) && $m['role'] === 'assistant') ? 'model' : 'user';
        $contents[] = array('role' => $role, 'parts' => array(array('text' => isset($m['content']) ? strval($m['content']) : '')));
    }
    $body = array('contents' => $contents,
                  'generationConfig' => array('maxOutputTokens' => $maxTokens, 'temperature' => 0.4));
    if ($system !== '') $body['systemInstruction'] = array('parts' => array(array('text' => $system)));
    $json_body = json_encode($body);

    foreach ($GEMINI_MODELS as $model) {
        $url = 'https://generativelanguage.googleapis.com/v1beta/models/' . $model . ':generateContent?key=' . urlencode($GEMINI_API_KEY);
        $resp = http_post_json($url, "Content-Type: application/json\r\n", $json_body, 30);
        if ($resp === false) { $last_err = 'Gemini unavailable'; continue; }
        $d = json_decode($resp, true);
        if (isset($d['candidates'][0]['content']['parts']) && is_array($d['candidates'][0]['content']['parts'])) {
            foreach ($d['candidates'][0]['content']['parts'] as $p) {
                if (isset($p['text'])) $text .= $p['text'];
            }
        }
        if ($text !== '') break;                       // success
        if (isset($d['error']['message'])) {
            $last_err = $d['error']['message'];
            $m_low = strtolower($last_err);
            // model unavailable -> try next model; otherwise stop Gemini and try Groq
            if (strpos($m_low, 'not available') === false && strpos($m_low, 'not found') === false
                && strpos($m_low, 'is not supported') === false) break;
        }
    }
}

// ── FALLBACK: Groq (OpenAI-compatible) ──
if ($text === '' && $has_groq) {
    $oa = array();
    if ($system !== '') $oa[] = array('role' => 'system', 'content' => $system);
    foreach ($messages as $m) {
        $oa[] = array('role' => (isset($m['role']) && $m['role'] === 'assistant') ? 'assistant' : 'user',
                      'content' => isset($m['content']) ? strval($m['content']) : '');
    }
    $payload = json_encode(array('model' => $GROQ_MODEL, 'messages' => $oa,
                                                               'max_tokens' => $maxTokens, 'temperature' => 0.4, 'reasoning_effort' => 'low'));
    $headers = "Content-Type: application/json\r\nAuthorization: Bearer " . $GROQ_API_KEY . "\r\n";
    $resp = http_post_json('https://api.groq.com/openai/v1/chat/completions', $headers, $payload, 30);
    if ($resp !== false) {
        $d = json_decode($resp, true);
        if (isset($d['choices'][0]['message']['content'])) $text = strval($d['choices'][0]['message']['content']);
        if ($text === '' && isset($d['error']['message'])) $last_err = $d['error']['message'];
    }
}

if ($text === '') {
    http_response_code(502);
    echo json_encode(array('error' => $last_err));
    exit;
}

if ($qq_cache_file !== '' && strlen($text) > 40) { @file_put_contents($qq_cache_file, $text); }

if ($quizSurah > 0 && $quizLang !== '') {
    $parsed = null;
    $clean = preg_replace('/^```[a-zA-Z]*\\s*|\\s*```$/', '', trim($text));
    $start = strpos($clean, '[');
    $end = strrpos($clean, ']');
    if ($start !== false && $end !== false && $end > $start) {
        $jsonSlice = substr($clean, $start, $end - $start + 1);
        $jsonSlice = preg_replace('/,\\s*([\\]}])/', '$1', $jsonSlice);
        $decoded = json_decode($jsonSlice, true);
        if (is_array($decoded)) $parsed = $decoded;
    }
    if ($parsed !== null) {
        if ($quizLang === 'ta') { qq_remote_save($quizSurah, $quizLang, $parsed); } else { @qq_save_questions_to_db($quizSurah, $quizLang, $parsed); }
    }
}

echo json_encode(array('text' => $text));
