<?php
/**
 * Bayyinah answer feedback (Claude, 25-11-2026).
 * Saves each helpful / not helpful vote to <domain>/quran-feedback/bayyinah.jsonl (outside the web root).
 * "Not helpful" votes are also e-mailed to info@godalone.in (at most 10 e-mails a day per site),
 * so weak answers can be checked and the instructions improved.
 */
header( 'Content-Type: application/json; charset=utf-8' );
header( 'Cache-Control: no-store' );
if ( 'POST' !== $_SERVER['REQUEST_METHOD'] ) { http_response_code( 405 ); exit( '{"ok":false}' ); }

$in = json_decode( file_get_contents( 'php://input' ), true );
if ( ! is_array( $in ) ) { http_response_code( 400 ); exit( '{"ok":false}' ); }
$v = isset( $in['v'] ) && 'down' === $in['v'] ? 'down' : 'up';
$q = mb_substr( trim( strip_tags( (string) ( isset( $in['q'] ) ? $in['q'] : '' ) ) ), 0, 600 );
$a = mb_substr( trim( strip_tags( (string) ( isset( $in['a'] ) ? $in['a'] : '' ) ) ), 0, 4000 );
$l = isset( $in['lang'] ) && in_array( $in['lang'], array( 'en', 'ta', 'hi' ), true ) ? $in['lang'] : 'en';
if ( '' === $a ) { http_response_code( 400 ); exit( '{"ok":false}' ); }

/* 30 votes per hour per visitor */
$ip  = isset( $_SERVER['REMOTE_ADDR'] ) ? $_SERVER['REMOTE_ADDR'] : '0';
$dir = dirname( dirname( __DIR__ ) ) . '/quran-feedback';
if ( ! is_dir( $dir ) ) { @mkdir( $dir, 0750, true ); }
$rl  = $dir . '/.bq-rl-' . md5( $ip ) . '.json';
$now = time();
$ts  = is_file( $rl ) ? json_decode( (string) @file_get_contents( $rl ), true ) : array();
$ts  = array_values( array_filter( is_array( $ts ) ? $ts : array(), function ( $x ) use ( $now ) { return $now - $x < 3600; } ) );
if ( count( $ts ) >= 30 ) { http_response_code( 429 ); exit( '{"ok":false}' ); }
$ts[] = $now; @file_put_contents( $rl, json_encode( $ts ) );

$host = preg_replace( '/^www\./', '', strtolower( (string) $_SERVER['HTTP_HOST'] ) );
$row  = array( 't' => gmdate( 'c' ), 'site' => $host, 'v' => $v, 'lang' => $l, 'q' => $q, 'a' => $a );
@file_put_contents( $dir . '/bayyinah.jsonl', json_encode( $row, JSON_UNESCAPED_UNICODE ) . "\n", FILE_APPEND | LOCK_EX );

if ( 'down' === $v ) {
	$day = $dir . '/.bq-mail-' . gmdate( 'Ymd' );
	$n   = (int) @file_get_contents( $day );
	if ( $n < 10 ) {
		@file_put_contents( $day, (string) ( $n + 1 ) );
		$body = "A reader marked a Bayyinah answer as NOT helpful on {$host} (answer language: {$l}).\n\n"
			. "Question:\n{$q}\n\nAnswer:\n{$a}\n\n"
			. "All votes are saved in quran-feedback/bayyinah.jsonl on the server.\n";
		@mail( 'info@godalone.in', 'Bayyinah answer marked not helpful — ' . $host, $body, "From: no-reply@{$host}\r\nContent-Type: text/plain; charset=UTF-8\r\n" );
	}
}
echo '{"ok":true}';
