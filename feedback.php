<?php
/* Quran app: "Send feedback" receiver (24 Nov 2026).
   Saves each message outside the web root (../../quran-feedback/feedback.jsonl)
   and e-mails it to info@godalone.in. Small per-IP limit against abuse. */
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function out($code, $arr) { http_response_code($code); echo json_encode($arr, JSON_UNESCAPED_UNICODE); exit; }

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') out(405, ['ok' => false, 'error' => 'method']);
$raw = file_get_contents('php://input', false, null, 0, 24000);
$d = json_decode($raw, true);
if (!is_array($d)) out(400, ['ok' => false, 'error' => 'bad']);
if (!empty($d['website'])) out(200, ['ok' => true]); /* honeypot field: bots fill it */

function clean($s, $max) {
  $s = trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', (string)$s));
  return mb_substr($s, 0, $max, 'UTF-8');
}
$msg = clean($d['message'] ?? '', 3000);
if (mb_strlen($msg, 'UTF-8') < 2) out(400, ['ok' => false, 'error' => 'empty']);
$name = clean($d['name'] ?? '', 120);
$contact = clean($d['contact'] ?? '', 160);
$page = clean($d['page'] ?? '', 300);
$lang = clean($d['lang'] ?? '', 10);
$test = !empty($d['test']);

$dir = dirname(__DIR__, 2) . '/quran-feedback';
if (!is_dir($dir)) @mkdir($dir, 0700, true);

/* rate limit: 6 messages per IP per hour */
$ip = $_SERVER['REMOTE_ADDR'] ?? '';
$key = substr(hash('sha256', $ip . '|qfb'), 0, 16);
$rlFile = $dir . '/rate.json';
$now = time();
$rl = [];
if (is_file($rlFile)) { $rl = json_decode((string)@file_get_contents($rlFile), true) ?: []; }
foreach ($rl as $k => $list) { $rl[$k] = array_values(array_filter((array)$list, function ($t) use ($now) { return $t > $now - 3600; })); if (!$rl[$k]) unset($rl[$k]); }
if (count($rl[$key] ?? []) >= 6) out(429, ['ok' => false, 'error' => 'later']);
$rl[$key][] = $now;
@file_put_contents($rlFile, json_encode($rl), LOCK_EX);

$host = preg_replace('/^www\./', '', strtolower($_SERVER['HTTP_HOST'] ?? 'godalone.in'));
$row = [
  'time' => gmdate('c'), 'site' => $host, 'name' => $name, 'contact' => $contact,
  'message' => $msg, 'page' => $page, 'lang' => $lang,
  'ua' => clean($_SERVER['HTTP_USER_AGENT'] ?? '', 220), 'test' => $test
];
@file_put_contents($dir . '/feedback.jsonl', json_encode($row, JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND | LOCK_EX);

if (!$test) {
  $subject = '=?UTF-8?B?' . base64_encode('Quran app feedback (' . $host . ')') . '?=';
  $body = "New feedback from the Quran app\n\n"
    . "Site: $host\nName: " . ($name !== '' ? $name : '-') . "\nContact: " . ($contact !== '' ? $contact : '-')
    . "\nPage: $page\nLanguage: $lang\nTime (UTC): " . gmdate('Y-m-d H:i') . "\n\n"
    . "Message:\n$msg\n\n-- \nDevice: " . $row['ua'] . "\n";
  $headers = "From: GodAlone Quran <no-reply@" . $host . ">\r\n"
    . "Content-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\nMIME-Version: 1.0\r\n";
  if (filter_var($contact, FILTER_VALIDATE_EMAIL)) $headers .= "Reply-To: " . $contact . "\r\n";
  @mail('info@godalone.in', $subject, $body, $headers);
}
out(200, ['ok' => true]);
