<?php
/**
 * Quran app quiz bank — live from the Quranic Quiz database (approved questions only).
 *
 * GET quiz-bank.php?lang=en|ta|hi  →  [ {q, o:[..], a:index, s:sura, r:"s:a"}, ... ]
 *
 * One source for website and app: anything Activated in WP Admin → Quranic Quiz
 * appears here (cached for 10 minutes).
 *  - English: godalone.in database
 *  - Tamil:   kadavulmattum.org database
 *  - Hindi:   ekkhuda.org database
 * Each site serves its own language from its own database and fetches the
 * other two languages from the sister sites.
 * If anything fails, the old static quiz-bank-<lang>.json file is served instead.
 */
header( 'Content-Type: application/json; charset=utf-8' );
header( 'Cache-Control: public, max-age=300' );
header( 'Access-Control-Allow-Origin: *' );

$lang  = isset( $_GET['lang'] ) ? strtolower( (string) $_GET['lang'] ) : 'en';
$lang  = in_array( $lang, array( 'en', 'ta', 'hi' ), true ) ? $lang : 'en';
$host  = strtolower( preg_replace( '/^www\./', '', isset( $_SERVER['HTTP_HOST'] ) ? $_SERVER['HTTP_HOST'] : '' ) );
$site  = ( false !== strpos( $host, 'kadavulmattum.org' ) ) ? 'ta' : ( ( false !== strpos( $host, 'ekkhuda.org' ) ) ? 'hi' : 'en' );
$here  = __DIR__;
$cdir  = $here . '/.qb-cache';
$cfile = $cdir . '/' . $lang . '.json';
$ttl   = 600;

function qbx_static( $lang ) {
	$f = '/home/u948392773/domains/godalone.in/public_html/quran/quiz-bank-' . $lang . '.json';
	return is_readable( $f ) ? (string) file_get_contents( $f ) : '[]';
}
function qbx_send( $json ) { echo $json; exit; }

if ( is_readable( $cfile ) && ( time() - filemtime( $cfile ) ) < $ttl ) { qbx_send( file_get_contents( $cfile ) ); }

$out = null;
// Which site's database holds this language?
$local = ( $lang === $site );

if ( $local ) {
	define( 'WP_USE_THEMES', false );
	require_once dirname( $here ) . '/wp-load.php';
	if ( class_exists( 'QQ_DB' ) ) {
		global $wpdb;
		$T    = QQ_DB::questions_table();
		$rows = $wpdb->get_results( "SELECT question,option_a,option_b,option_c,option_d,correct_option,reference,category FROM {$T} WHERE active = 1 ORDER BY id ASC", ARRAY_A ); // phpcs:ignore
		$list = array();
		foreach ( (array) $rows as $r ) {
			$o = array();
			foreach ( array( 'option_a', 'option_b', 'option_c', 'option_d' ) as $k ) {
				if ( null !== $r[ $k ] && '' !== trim( (string) $r[ $k ] ) ) { $o[] = trim( (string) $r[ $k ] ); }
			}
			$a = ord( strtoupper( (string) $r['correct_option'] ) ) - 65;
			if ( count( $o ) < 2 || $a < 0 || $a >= count( $o ) ) { continue; }
			$ref = '';
			if ( preg_match( '/(\d{1,3}):(\d{1,3}(?:\s*-\s*\d{1,3})?)/', (string) $r['reference'], $m ) ) { $ref = $m[1] . ':' . preg_replace( '/\s+/', '', $m[2] ); }
			$s = 0;
			if ( preg_match( '/^(?:app-bank|ai-chapter):(\d{1,3})/', (string) $r['category'], $m ) ) { $s = (int) $m[1]; }
			elseif ( '' !== $ref ) { $s = (int) $ref; }
			if ( $s < 0 || $s > 114 ) { $s = 0; }
			$list[] = array( 'q' => trim( (string) $r['question'] ), 'o' => $o, 'a' => $a, 's' => $s, 'r' => $ref );
		}
		if ( count( $list ) > 20 ) { $out = json_encode( $list, JSON_UNESCAPED_UNICODE ); }
	}
} else {
	// Other language lives on the sister site.
	$srcs = array( 'en' => 'https://godalone.in/quran/quiz-bank.php?lang=en', 'ta' => 'https://kadavulmattum.org/quran/quiz-bank.php?lang=ta', 'hi' => 'https://ekkhuda.org/quran/quiz-bank.php?lang=hi' );
	$src  = $srcs[ $lang ];
	$ctx = stream_context_create( array( 'http' => array( 'timeout' => 8, 'header' => "User-Agent: GodAlone-QuizBank\r\n" ) ) );
	$got = @file_get_contents( $src, false, $ctx );
	if ( false !== $got ) {
		$j = json_decode( $got, true );
		if ( is_array( $j ) && count( $j ) > 20 ) { $out = $got; }
	}
}

if ( null === $out ) {
	// Keep serving the last good copy, else the old static file.
	if ( is_readable( $cfile ) ) { qbx_send( file_get_contents( $cfile ) ); }
	qbx_send( qbx_static( $lang ) );
}

if ( ! is_dir( $cdir ) ) {
	@mkdir( $cdir, 0755, true );
	@file_put_contents( $cdir . '/.htaccess', "Require all denied\n" );
}
@file_put_contents( $cfile . '.tmp', $out );
@rename( $cfile . '.tmp', $cfile );
qbx_send( $out );
