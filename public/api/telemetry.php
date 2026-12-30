<?php
/**
 * Thrunox Systems — Visitor & Section Telemetry Ingestion Handler
 * 
 * Silently ingests client-side section visibility, dwell times, and device category.
 * Anonymizes visitor identification using daily cryptographic salt for privacy compliance.
 * Storage: Supabase on staging, local CSV during development
 */

header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'error' => 'Method Not Allowed']);
    exit;
}

// Support both JSON body and standard form post
$raw_input = file_get_contents('php://input');
$data = json_decode($raw_input, true);
if (!$data || !is_array($data)) {
    $data = $_POST;
}

$section = preg_replace('/[^a-zA-Z0-9_\-]/', '', trim($data['section'] ?? 'about'));
$dwell_time = max(1, min(7200, intval($data['dwell_time'] ?? 1)));
$device = in_array(strtolower($data['device'] ?? ''), ['desktop', 'tablet', 'mobile']) ? strtolower($data['device']) : 'desktop';
$referrer = substr(filter_var($data['referrer'] ?? '', FILTER_SANITIZE_URL), 0, 255);
$timestamp = date('Y-m-d H:i:s T');

// Generate privacy-safe anonymized daily visitor fingerprint
$ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
$ua = $_SERVER['HTTP_USER_AGENT'] ?? 'unknown';
$salt = date('Y-m-d') . '_thrunox_telemetry_salt';
$visitor_id = substr(hash('sha256', $ip . $ua . $salt), 0, 16);

// Persist to analytics_log.csv
$log_file = __DIR__ . '/analytics_log.csv';
$file_exists = file_exists($log_file);
require_once __DIR__.'/cloud.php';
if(cloudEnabled()&&!cloudAdd('telemetry',[$timestamp,$visitor_id,$section,$dwell_time,$device,$referrer]))cloudFail();
$fp = cloudEnabled()?false:@fopen($log_file, 'a');

if ($fp) {
    if (!$file_exists || filesize($log_file) === 0) {
        fputcsv($fp, [
            'Timestamp',
            'Visitor_ID',
            'Section',
            'Dwell_Time_Seconds',
            'Device',
            'Referrer'
        ]);
    }
    fputcsv($fp, [
        $timestamp,
        $visitor_id,
        $section,
        $dwell_time,
        $device,
        $referrer
    ]);
    fclose($fp);
}

echo json_encode(['success' => true]);
