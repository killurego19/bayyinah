<?php
/* Quran app: daily verse notification (24 Nov 2026).
   Web Push with VAPID and an empty message: the phone wakes the service worker,
   which asks this file for today's verse (?a=today) and shows it.
   Data lives outside the web root in ../../quran-push/ (key, subscriptions, cache).
   Cron (every 15 min):  php /path/to/public_html/quran/daily-verse.php send
   25 Nov 2026: no time to choose. A verse is sent at 7:00, 11:00, 15:00, 19:00 and 22:00
   in the reader's own time zone, a different verse each time.                    */

$DIR = dirname(__DIR__, 2) . '/quran-push';
if (!is_dir($DIR)) @mkdir($DIR, 0700, true);
$SUBS = $DIR . '/subs.json';

/* well-loved verses, one a day in this order (Rashad Khalifa numbering) */
$REFS = ['2:186','13:28','39:53','94:5','2:286','65:3','3:139','2:152','40:60','93:3','2:255','16:97','39:36','29:69','3:173',
  '20:114','2:153','50:16','12:87','14:7','17:23','2:201','3:8','7:23','21:87','25:74','14:41','17:80','20:25','18:10',
  '112:1','59:22','59:23','59:24','42:11','6:162','6:163','51:56','3:190','3:191','24:35','57:4','6:59','10:62','41:30',
  '16:90','4:135','5:8','49:13','49:10','41:34','25:63','31:18','17:24','16:125','3:159','4:36','2:177','3:92','2:274',
  '33:41','7:205','73:8','87:14','87:15','29:45','8:2','2:45','64:11','9:51','65:2','35:15','23:115','67:2','18:46',
  '93:5','94:6','103:3','2:256','13:11','3:26','10:57','17:9','17:111','7:180','7:55','7:56','2:115','21:107','33:70',
  '16:18','18:109','55:13','3:31','4:110','39:10','6:151','112:4','11:88','4:58'];

/* send times, local hours (owner: 7 am, 11 am, 3 pm, 7 pm and 10 pm) */
$SLOTS = [7, 11, 15, 19, 22];

/* current send slot for a local time: [day number, slot index]; before 7 am it is yesterday's last slot */
function slotOf($loc, $slots) {
  $min = (int)gmdate('G', $loc) * 60 + (int)gmdate('i', $loc);
  $day = intdiv($loc, 86400); $i = -1;
  foreach ($slots as $n => $h) { if ($min >= $h * 60) $i = $n; }
  if ($i < 0) { $day--; $i = count($slots) - 1; }
  return [$day, $i];
}

function b64u($s) { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }
function jout($code, $a) { http_response_code($code); header('Content-Type: application/json; charset=utf-8'); header('Cache-Control: no-store'); echo json_encode($a, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES); exit; }
function loadSubs($f) { if (!is_file($f)) return []; $j = json_decode((string)@file_get_contents($f), true); return is_array($j) ? $j : []; }
function saveSubs($f, $a) { $tmp = $f . '.tmp'; @file_put_contents($tmp, json_encode($a, JSON_UNESCAPED_SLASHES), LOCK_EX); @rename($tmp, $f); @chmod($f, 0600); }
function epHash($ep) { return substr(sha1($ep), 0, 20); }

function vapidKey($dir) {
  $f = $dir . '/vapid.pem';
  if (!is_file($f)) {
    $k = openssl_pkey_new(['curve_name' => 'prime256v1', 'private_key_type' => OPENSSL_KEYTYPE_EC]);
    openssl_pkey_export($k, $pem);
    @file_put_contents($f, $pem, LOCK_EX);
    @chmod($f, 0600);
  }
  return openssl_pkey_get_private((string)file_get_contents($f));
}
function vapidPub($k) {
  $d = openssl_pkey_get_details($k);
  return "\x04" . str_pad($d['ec']['x'], 32, "\0", STR_PAD_LEFT) . str_pad($d['ec']['y'], 32, "\0", STR_PAD_LEFT);
}
function derToRaw($der) {
  $p = 2;
  if (ord($der[1]) & 0x80) $p = 2 + (ord($der[1]) & 0x7f);
  $raw = '';
  for ($i = 0; $i < 2; $i++) {
    $p++;                       /* 0x02 INTEGER tag */
    $len = ord($der[$p]); $p++;
    $v = substr($der, $p, $len); $p += $len;
    $v = ltrim($v, "\0");
    $raw .= str_pad($v, 32, "\0", STR_PAD_LEFT);
  }
  return $raw;
}
function sendPush($ep, $k) {
  $u = parse_url($ep);
  if (!$u || ($u['scheme'] ?? '') !== 'https') return 0;
  $aud = 'https://' . $u['host'];
  $h = b64u(json_encode(['typ' => 'JWT', 'alg' => 'ES256']));
  $p = b64u(json_encode(['aud' => $aud, 'exp' => time() + 12 * 3600, 'sub' => 'mailto:info@godalone.in']));
  $sig = '';
  openssl_sign($h . '.' . $p, $sig, $k, OPENSSL_ALGO_SHA256);
  $jwt = $h . '.' . $p . '.' . b64u(derToRaw($sig));
  $ch = curl_init($ep);
  curl_setopt_array($ch, [
    CURLOPT_POST => true, CURLOPT_POSTFIELDS => '', CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 15,
    CURLOPT_HTTPHEADER => ['TTL: 14400', 'Urgency: normal', 'Content-Length: 0',
      'Authorization: vapid t=' . $jwt . ', k=' . b64u(vapidPub($k))]
  ]);
  curl_exec($ch);
  $code = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
  curl_close($ch);
  return $code;
}

/* today's verse (date in the reader's time zone) */
function todayVerse($dir, $refs, $lang, $tzMin) {
  global $SLOTS;
  $loc = time() + $tzMin * 60;
  list($day, $si) = slotOf($loc, $SLOTS);
  $date = gmdate('Y-m-d', $day * 86400) . '-' . $si;
  $idx = ($day * count($SLOTS) + $si) % count($refs);
  $ref = $refs[$idx];
  $cache = $dir . '/today-' . $date . '-' . $ref . '.json';
  $v = null;
  if (is_file($cache)) $v = json_decode((string)file_get_contents($cache), true);
  if (!$v) {
    list($s, $a) = array_map('intval', explode(':', $ref));
    $data = json_decode((string)@file_get_contents(__DIR__ . '/quran-data.json'), true);
    if (is_array($data)) {
      foreach ($data as $row) {
        if ((int)$row['Surah'] === $s && (int)$row['Ayah'] === $a) {
          $v = ['s' => $s, 'a' => $a, 'en' => $row['English'] ?? '', 'ta' => $row['Tamil'] ?? '', 'hi' => $row['Hindi'] ?? ''];
          break;
        }
      }
    }
    if ($v) {
      foreach (glob($dir . '/today-*.json') ?: [] as $old) { if (filemtime($old) < time() - 3 * 86400) @unlink($old); }
      @file_put_contents($cache, json_encode($v, JSON_UNESCAPED_UNICODE), LOCK_EX);
    }
  }
  if (!$v) return null;
  $titles = ['en' => 'A verse for you', 'ta' => 'உங்களுக்கான வசனம்', 'hi' => 'आपके लिए आयत'];
  $txt = trim(str_replace('*', '', (string)($v[$lang] ?? '')));
  if ($txt === '') { $txt = trim(str_replace('*', '', (string)$v['en'])); }
  return ['title' => ($titles[$lang] ?? $titles['en']) . ' · ' . $v['s'] . ':' . $v['a'], 'body' => $txt,
    'url' => './#/' . $v['s'] . '/' . $v['a'], 'tag' => 'daily-verse'];
}

/* ---------- cron: send ---------- */
if (php_sapi_name() === 'cli') {
  if (($argv[1] ?? '') !== 'send') { echo "usage: php daily-verse.php send\n"; exit(0); }
  $fp = fopen($DIR . '/send.lock', 'c');
  if (!$fp || !flock($fp, LOCK_EX | LOCK_NB)) exit(0);
  $subs = loadSubs($SUBS);
  if (!$subs) exit(0);
  $k = vapidKey($DIR);
  $changed = false; $sent = 0;
  foreach ($subs as $id => $s) {
    $loc = time() + (int)$s['tz'] * 60;
    list($day, $si) = slotOf($loc, $SLOTS);
    $key = $day . '-' . $si;
    $min = (int)gmdate('G', $loc) * 60 + (int)gmdate('i', $loc);
    $target = $SLOTS[$si] * 60;
    if (($s['last'] ?? '') === $key) continue;
    if ($min < $target || $min >= $target + 40) continue;
    $code = sendPush($s['ep'], $k);
    if ($code === 404 || $code === 410) { unset($subs[$id]); $changed = true; continue; }
    if ($code >= 200 && $code < 300) { $subs[$id]['last'] = $key; $changed = true; $sent++; }
  }
  if ($changed) saveSubs($SUBS, $subs);
  echo date('c') . " sent $sent\n";
  exit(0);
}

/* ---------- web requests ---------- */
$a = $_GET['a'] ?? '';
if ($a === 'key') {
  jout(200, ['key' => b64u(vapidPub(vapidKey($DIR)))]);
}
if ($a === 'today') {
  $subs = loadSubs($SUBS);
  $id = preg_replace('/[^a-f0-9]/', '', (string)($_GET['e'] ?? ''));
  $lang = $_GET['l'] ?? '';
  $tz = isset($_GET['tz']) ? (int)$_GET['tz'] : 330;
  if ($id && isset($subs[$id])) { $lang = $subs[$id]['l']; $tz = (int)$subs[$id]['tz']; }
  if (!in_array($lang, ['en', 'ta', 'hi'], true)) $lang = 'en';
  $v = todayVerse($DIR, $REFS, $lang, max(-720, min(840, $tz)));
  if (!$v) jout(500, ['ok' => false]);
  jout(200, $v);
}
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') jout(405, ['ok' => false]);
$d = json_decode((string)file_get_contents('php://input', false, null, 0, 8000), true);
if (!is_array($d)) jout(400, ['ok' => false]);
$ep = (string)($d['endpoint'] ?? '');
if (strlen($ep) > 1200 || strpos($ep, 'https://') !== 0) jout(400, ['ok' => false, 'error' => 'endpoint']);
$id = epHash($ep);
$subs = loadSubs($SUBS);

if ($a === 'sub') {
  $t = (string)($d['time'] ?? '07:00');
  if (!preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $t)) $t = '07:00';   /* time is no longer used */
  $tz = max(-720, min(840, (int)($d['tz'] ?? 330)));
  $l = in_array($d['lang'] ?? '', ['en', 'ta', 'hi'], true) ? $d['lang'] : 'en';
  if (!isset($subs[$id]) && count($subs) >= 50000) jout(503, ['ok' => false]);
  $last = $subs[$id]['last'] ?? '';
  $subs[$id] = ['ep' => $ep, 't' => $t, 'tz' => $tz, 'l' => $l, 'last' => $last, 'ts' => time()];
  saveSubs($SUBS, $subs);
  jout(200, ['ok' => true, 'id' => $id]);
}
if ($a === 'unsub') {
  if (isset($subs[$id])) { unset($subs[$id]); saveSubs($SUBS, $subs); }
  jout(200, ['ok' => true]);
}
if ($a === 'test') {
  if (!isset($subs[$id])) jout(404, ['ok' => false]);
  $now = time(); $tl = (array)($subs[$id]['tests'] ?? []);
  $tl = array_values(array_filter($tl, function ($x) use ($now) { return $x > $now - 3600; }));
  if (count($tl) >= 3) jout(429, ['ok' => false, 'error' => 'later']);
  $tl[] = $now; $subs[$id]['tests'] = $tl; saveSubs($SUBS, $subs);
  $code = sendPush($ep, vapidKey($DIR));
  jout(200, ['ok' => $code >= 200 && $code < 300, 'code' => $code]);
}
jout(400, ['ok' => false]);
