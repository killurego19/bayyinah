<?php
// sync-quran-data.php — ONGOING build tool (safe to leave in place, unlike the
// old one-time convert-xlsx-to-json.php). Converts quran-data.xlsx into
// quran-data.json using the same row-shape as SheetJS's
// XLSX.utils.sheet_to_json(), but:
//   - only re-converts when the .xlsx is newer than the .json (cheap to call often)
//   - requires a secret key, so it can't be triggered by a stranger
//   - keeps a one-file backup of the previous .json before overwriting
//   - sanity-checks the row count before replacing the live file
//
// SET THIS before uploading: a long random secret only you know.
$SECRET = 'REDACTED_SET_ON_SERVER';

// Expected row-count range for the Quran (6236 verses). Adjust only if your
// sheet legitimately has a different number of data rows.
$MIN_ROWS = 6000;
$MAX_ROWS = 6500;

header('Content-Type: text/plain; charset=utf-8');

$key = isset($_GET['key']) ? $_GET['key'] : '';
if (!hash_equals($SECRET, $key)) { http_response_code(403); die('Forbidden'); }

$src  = __DIR__ . '/quran-data.xlsx';
$dst  = __DIR__ . '/quran-data.json';
$bak  = __DIR__ . '/quran-data.json.bak';

if (!file_exists($src)) { http_response_code(404); die('quran-data.xlsx not found'); }

$force = isset($_GET['force']);
if (!$force && file_exists($dst) && filemtime($dst) >= filemtime($src)) {
    echo "SKIP no-change xlsx_mtime=" . date('c', filemtime($src)) . " json_mtime=" . date('c', filemtime($dst));
    exit;
}

$zip = new ZipArchive();
if ($zip->open($src) !== true) { http_response_code(500); die('Cannot open xlsx as zip'); }

// ---- shared strings ----
$shared = [];
$ssRaw = $zip->getFromName('xl/sharedStrings.xml');
if ($ssRaw !== false) {
    $xml = simplexml_load_string($ssRaw);
    foreach ($xml->si as $si) {
        if (isset($si->t)) {
            $shared[] = (string)$si->t;
        } else {
            $text = '';
            foreach ($si->r as $r) { $text .= (string)$r->t; }
            $shared[] = $text;
        }
    }
}

// ---- resolve first sheet's xml path via workbook rels ----
$wbXml   = simplexml_load_string($zip->getFromName('xl/workbook.xml'));
$relsXml = simplexml_load_string($zip->getFromName('xl/_rels/workbook.xml.rels'));
$relMap = [];
foreach ($relsXml->Relationship as $rel) {
    $relMap[(string)$rel['Id']] = (string)$rel['Target'];
}
$rNs = $wbXml->sheets->sheet[0]->attributes('http://schemas.openxmlformats.org/officeDocument/2006/relationships');
$rId = (string)$rNs['id'];
$sheetTarget = $relMap[$rId];
$sheetPath = (strpos($sheetTarget, '/') === 0) ? ltrim($sheetTarget, '/') : 'xl/' . $sheetTarget;

$sheetXml = simplexml_load_string($zip->getFromName($sheetPath));

function colToIndex($ref) {
    $col = preg_replace('/[0-9]+/', '', $ref);
    $idx = 0;
    for ($i = 0; $i < strlen($col); $i++) { $idx = $idx * 26 + (ord($col[$i]) - 64); }
    return $idx - 1;
}

$rows = [];
foreach ($sheetXml->sheetData->row as $row) {
    $rowData = [];
    foreach ($row->c as $c) {
        $ref = (string)$c['r'];
        $colIdx = colToIndex($ref);
        $type = (string)$c['t'];
        if ($type === 'inlineStr') {
            $val = isset($c->is->t) ? (string)$c->is->t : '';
        } elseif (!isset($c->v)) {
            continue;
        } else {
            $raw = (string)$c->v;
            if ($type === 's') {
                $sidx = (int)$raw;
                $val = isset($shared[$sidx]) ? $shared[$sidx] : '';
            } elseif ($type === 'b') {
                $val = ($raw === '1');
            } elseif ($type === 'str') {
                $val = $raw;
            } else {
                $val = (strpos($raw, '.') !== false || stripos($raw, 'e') !== false)
                    ? (float)$raw
                    : (int)$raw;
            }
        }
        $rowData[$colIdx] = $val;
    }
    if (!empty($rowData)) $rows[] = $rowData;
}

if (count($rows) < 2) { http_response_code(500); die('No data rows found'); }

$headerRow = array_shift($rows);
$headers = $headerRow;

$result = [];
foreach ($rows as $rowData) {
    $obj = [];
    foreach ($rowData as $colIdx => $val) {
        if (!isset($headers[$colIdx])) continue;
        $h = (string)$headers[$colIdx];
        $obj[$h] = $val;
    }
    if (!empty($obj)) $result[] = $obj;
}

$n = count($result);
if ($n < $MIN_ROWS || $n > $MAX_ROWS) {
    http_response_code(500);
    die("Aborted: row count $n is outside the expected range [$MIN_ROWS, $MAX_ROWS] — " .
        "the sheet may be malformed. quran-data.json was NOT touched.");
}

$json = json_encode($result, JSON_UNESCAPED_UNICODE);
if ($json === false) { http_response_code(500); die('json_encode failed: ' . json_last_error_msg()); }

// Back up the current json (single rolling backup) before overwriting.
if (file_exists($dst)) {
    copy($dst, $bak);
}

file_put_contents($dst, $json);
touch($dst); // ensure json_mtime > xlsx_mtime so the next call SKIPs until xlsx changes again

echo "OK rows=$n bytes=" . filesize($dst) . " updated=" . date('c');
