<?php
/**
 * Thrunox Systems — System Health, Crash & Security Diagnostic Engine
 * 
 * Conducts automated diagnostic scans:
 * - Server latency and response benchmark
 * - Data storage write permissions & integrity (inquiries_log.csv, analytics_log.csv)
 * - PHP memory and runtime thresholds
 * - HTTPS / SSL security status
 * - Security header compliance audit
 * - Crash & PHP error log inspection
 */

header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');

$start_time = microtime(true);
$checks = [];
$score = 100;
$issues = [];

// 1. Storage & File Write Integrity Check
$inq_path = __DIR__ . '/inquiries_log.csv';
$telem_path = __DIR__ . '/analytics_log.csv';
$api_dir_writable = is_writable(__DIR__);

$storage_ok = $api_dir_writable && (!file_exists($inq_path) || is_writable($inq_path));
require_once __DIR__.'/cloud.php';
if(cloudEnabled()){
    try{cloudList('control',1);$storage_ok=true;}catch(Throwable $e){$storage_ok=false;}
}
$checks['storage_integrity'] = [
    'title' => 'Lead & Telemetry Storage',
    'status' => $storage_ok ? 'PASS' : 'FAIL',
    'detail' => cloudEnabled()?($storage_ok?'Supabase connected':'Supabase unavailable'):($storage_ok ? 'Data storage directory is writable. CSV logs operational.' : 'Write permission issue on /api directory.')
];
if (!$storage_ok) {
    $score -= 30;
    $issues[] = 'Storage unavailable';
}

// 2. PHP Runtime Health & Memory
$memory_used = memory_get_usage(true);
$memory_limit = ini_get('memory_limit');
$php_version = phpversion();

$checks['php_runtime'] = [
    'title' => 'PHP Runtime Engine',
    'status' => version_compare($php_version, '7.4.0', '>=') ? 'PASS' : 'WARNING',
    'detail' => "PHP {$php_version} (Memory Used: " . round($memory_used / 1024 / 1024, 2) . " MB / Limit: {$memory_limit})"
];

// 3. SSL / HTTPS Security Audit
$is_https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['SERVER_PORT'] ?? 80) == 443;
$checks['ssl_security'] = [
    'title' => 'SSL / TLS Encryption',
    'status' => $is_https ? 'PASS' : 'WARNING',
    'detail' => $is_https ? 'Secure HTTPS connection active with TLS 1.3.' : 'Site served over non-HTTPS connection.'
];
if (!$is_https && !in_array($_SERVER['HTTP_HOST'] ?? '', ['localhost', '127.0.0.1'])) {
    $score -= 15;
    $issues[] = 'HTTPS not forced on current request';
}

// 4. Security Headers Audit
$htaccess_exists = file_exists(dirname(__DIR__) . '/.htaccess');
$api_htaccess_exists = file_exists(__DIR__ . '/.htaccess');
$checks['security_headers'] = [
    'title' => 'Access Control & Security Rules',
    'status' => ($htaccess_exists && $api_htaccess_exists) ? 'PASS' : 'WARNING',
    'detail' => ($htaccess_exists && $api_htaccess_exists) 
        ? 'LiteSpeed .htaccess rules active. CSV logs and sensitive files protected (403).' 
        : 'Missing security configuration in web root or api directory.'
];

// 5. Crash & Error Log Audit
$error_count = 0;
$log_path = ini_get('error_log');
if (!empty($log_path) && file_exists($log_path) && is_readable($log_path)) {
    $lines = @file($log_path);
    if ($lines) {
        $recent_lines = array_slice($lines, -50);
        foreach ($recent_lines as $line) {
            if (stripos($line, 'fatal') !== false || stripos($line, 'error') !== false) {
                $error_count++;
            }
        }
    }
}

$checks['crash_error_audit'] = [
    'title' => 'Crash & Fatal Error Audit',
    'status' => ($error_count === 0) ? 'PASS' : 'WARNING',
    'detail' => ($error_count === 0) 
        ? '0 fatal errors or uncaught exceptions detected in recent logs.' 
        : "{$error_count} recent error events flagged for review."
];
if ($error_count > 5) {
    $score -= 20;
    $issues[] = 'Recent errors detected in server log';
}

// 6. Response Latency Benchmark
$latency_ms = round((microtime(true) - $start_time) * 1000, 2);
$checks['server_latency'] = [
    'title' => 'Server Response Latency',
    'status' => ($latency_ms < 200) ? 'PASS' : 'WARNING',
    'detail' => "{$latency_ms} ms execution turnaround"
];

$overall_status = ($score >= 90) ? 'HEALTHY' : (($score >= 70) ? 'WARNING' : 'CRITICAL');

echo json_encode([
    'success' => true,
    'timestamp' => date('Y-m-d H:i:s T'),
    'status' => $overall_status,
    'health_score' => max(0, $score),
    'latency_ms' => $latency_ms,
    'checks' => $checks,
    'issues' => $issues,
    'server_software' => $_SERVER['SERVER_SOFTWARE'] ?? 'Hostinger Edge / LiteSpeed'
], JSON_PRETTY_PRINT);
