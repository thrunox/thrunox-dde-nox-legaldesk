<?php
/**
 * Thrunox Systems — Admin API & Authentication Handler
 * 
 * Features:
 * - Session-based authentication with the staging access PIN
 * - Brute-force rate limiting (max 5 failed attempts per IP)
 * - Inquiries reader & aggregator
 * - Telemetry analytics calculator for 3D pie charts
 * - Automated 10-minute health & crash audit integration
 * - CSV export
 */

// Strict session security settings
ini_set('session.cookie_httponly', 1);
ini_set('session.use_only_cookies', 1);
if (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') {
    ini_set('session.cookie_secure', 1);
}
session_start();
require_once __DIR__.'/activity-store.php';
if(cloudEnabled())set_exception_handler(static function(Throwable $e){cloudFail();});

header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store, no-cache, must-revalidate');

// Configured Master PIN
define('MASTER_PIN', getenv('STAGING_ADMIN_PIN') ?: '');
define('SESSION_TIMEOUT_SECONDS', 1800); // 30 mins

// Determine action
$action = $_GET['action'] ?? ($_POST['action'] ?? '');
if (empty($action)) {
    $raw = json_decode(file_get_contents('php://input'), true);
    if (is_array($raw) && !empty($raw['action'])) {
        $action = $raw['action'];
        $_POST = array_merge($_POST, $raw);
    }
}

// -------------------------------------------------------------
// Rate Limiter Helper
// -------------------------------------------------------------
function checkRateLimit($ip) {
    $lock_file = sys_get_temp_dir() . '/thrunox_ratelimit_' . md5($ip) . '.json';
    if (file_exists($lock_file)) {
        $data = json_decode(@file_get_contents($lock_file), true);
        if ($data && isset($data['count'], $data['time'])) {
            if (time() - $data['time'] < 900) { // 15-minute window
                if ($data['count'] >= 5) {
                    return false;
                }
            } else {
                @unlink($lock_file);
            }
        }
    }
    return true;
}

function recordFailedAttempt($ip) {
    $lock_file = sys_get_temp_dir() . '/thrunox_ratelimit_' . md5($ip) . '.json';
    $count = 1;
    if (file_exists($lock_file)) {
        $data = json_decode(@file_get_contents($lock_file), true);
        if ($data && (time() - $data['time'] < 900)) {
            $count = ($data['count'] ?? 0) + 1;
        }
    }
    @file_put_contents($lock_file, json_encode(['count' => $count, 'time' => time()]));
}

function clearRateLimit($ip) {
    $lock_file = sys_get_temp_dir() . '/thrunox_ratelimit_' . md5($ip) . '.json';
    if (file_exists($lock_file)) @unlink($lock_file);
}

// -------------------------------------------------------------
// Live IP-Tracked Admin Audit Event Logger (JSONL, Apache-denied)
// -------------------------------------------------------------
function getClientIpInfo(): array {
    $remote = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $xff = trim((string)($_SERVER['HTTP_X_FORWARDED_FOR'] ?? ''));
    // Keep only sanitized header value; never trust XFF blindly for auth/rate-limit
    $xff_clean = $xff !== '' ? substr(preg_replace('/[^0-9a-fA-F:., ]/', '', $xff), 0, 120) : '';
    return ['remote_addr' => $remote, 'x_forwarded_for' => $xff_clean];
}

function logAuditEvent(string $event, string $status, string $detail = ''): void {
    $log_file = activityRoot() . '/admin_audit_events.log';
    $ip_info = getClientIpInfo();
    $tz_ist = new DateTimeZone('Asia/Kolkata');
    $now_utc = new DateTimeImmutable('now', new DateTimeZone('UTC'));
    $now_ist = $now_utc->setTimezone($tz_ist);
    $sid = session_id();
    $entry = [
        'timestamp_ist' => $now_ist->format('Y-m-d H:i:s +05:30'),
        'timestamp_utc' => $now_utc->format('Y-m-d H:i:s \U\T\C'),
        'event' => $event,
        'status' => $status,
        'client_ip' => $ip_info['remote_addr'],
        'x_forwarded_for' => $ip_info['x_forwarded_for'],
        'method' => $_SERVER['REQUEST_METHOD'] ?? 'GET',
        'user_agent' => substr((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 220),
        'session_ref' => $sid !== '' ? substr(hash('sha256', $sid), 0, 12) : 'none',
        'detail' => substr($detail, 0, 240)
    ];
    if(cloudEnabled()){cloudAdd('admin',$entry);return;}
    @file_put_contents($log_file, json_encode($entry, JSON_UNESCAPED_SLASHES) . "\n", FILE_APPEND | LOCK_EX);
}

function readAuditEvents(int $limit = 500): array {
    $log_file = activityRoot() . '/admin_audit_events.log';
    if(cloudEnabled())return cloudList('admin',$limit);
    $lines=[];
    foreach ([__DIR__.'/admin_audit_events.log',$log_file] as $path) {
        if (!is_readable($path)) continue;
        $fp=fopen($path,'r');
        if (!$fp) continue;
        while (($line=fgets($fp))!==false) {
            $lines[]=$line;
            if (count($lines)>2*$limit) $lines=array_slice($lines,-$limit);
        }
        fclose($fp);
    }
    $lines=array_slice($lines,-$limit);
    $events = [];
    foreach (array_reverse($lines) as $line) {
        $row = json_decode($line, true);
        if (is_array($row)) $events[] = $row;
    }
    return $events;
}

function loadProtectedAuditDataset(): array {
    $data_file = dirname(__DIR__) . '/admin/audit_data.php';
    if (!file_exists($data_file)) {
        return ['error' => 'Audit dataset not found.', 'dataset' => [], 'sha256' => ''];
    }
    if (!defined('THRUNOX_AUDIT_ACCESS')) {
        define('THRUNOX_AUDIT_ACCESS', true);
    }
    require_once $data_file;
    return [
        'dataset' => thrunox_get_audit_dataset(),
        'sha256' => thrunox_get_audit_sha256(),
        'raw_json' => thrunox_get_audit_json()
    ];
}

// -------------------------------------------------------------
// Action: Login
// -------------------------------------------------------------
if ($action === 'login') {
    $client_ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    if (!checkRateLimit($client_ip)) {
        logAuditEvent('login_rate_limited', 'RATE_LIMITED', 'Exceeded 5 failed attempts in 15m window');
        http_response_code(429);
        echo json_encode([
            'success' => false, 
            'error' => 'Too many failed login attempts. Please wait 15 minutes before trying again.'
        ]);
        exit;
    }

    $submitted_pin = trim($_POST['pin'] ?? '');
    if (MASTER_PIN !== '' && hash_equals(MASTER_PIN, $submitted_pin)) {
        clearRateLimit($client_ip);
        session_regenerate_id(true);
        $_SESSION['thrunox_admin_auth'] = true;
        $_SESSION['thrunox_admin_time'] = time();
        logAuditEvent('login_success', 'OK', 'Admin PIN authentication succeeded');
        echo json_encode(['success' => true, 'message' => 'Authentication successful']);
    } else {
        recordFailedAttempt($client_ip);
        logAuditEvent('login_failed', 'DENIED', 'Invalid admin PIN submitted');
        http_response_code(401);
        echo json_encode(['success' => false, 'error' => 'Invalid PIN. Access denied.']);
    }
    exit;
}

// -------------------------------------------------------------
// Action: Logout
// -------------------------------------------------------------
if ($action === 'logout') {
    logAuditEvent('logout', 'OK', 'Admin session terminated');
    $_SESSION = [];
    if (ini_get("session.use_cookies")) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000,
            $params["path"], $params["domain"],
            $params["secure"], $params["httponly"]
        );
    }
    session_destroy();
    echo json_encode(['success' => true]);
    exit;
}

// -------------------------------------------------------------
// Check Authentication for subsequent protected actions
// -------------------------------------------------------------
$is_authenticated = false;
if (!empty($_SESSION['thrunox_admin_auth']) && $_SESSION['thrunox_admin_auth'] === true) {
    if (time() - ($_SESSION['thrunox_admin_time'] ?? 0) < SESSION_TIMEOUT_SECONDS) {
        if ($action!=='operations'||!isset($_GET['poll'])) $_SESSION['thrunox_admin_time'] = time();
        $is_authenticated = true;
    } else {
        $_SESSION['thrunox_admin_auth'] = false;
    }
}

if ($action === 'check_auth') {
    echo json_encode(['authenticated' => $is_authenticated]);
    exit;
}

if (!$is_authenticated) {
    http_response_code(401);
    echo json_encode(['success' => false, 'error' => 'Unauthorized. Please log in with PIN.']);
    exit;
}

// -------------------------------------------------------------
// Action: Export Inquiries CSV
// -------------------------------------------------------------
if ($action==='operations') {
    require __DIR__.'/operations.php';
    exit;
}
if ($action === 'export_csv') {
    logAuditEvent('export_inquiries_csv', 'OK', 'Exported inquiries CSV');
    $inq_file = __DIR__ . '/inquiries_log.csv';
    header('Content-Type: text/csv; charset=UTF-8');
    header('Content-Disposition: attachment; filename="thrunox_inquiries_' . date('Ymd_His') . '.csv"');
    if(cloudEnabled()){
        $fp=cloudCsv('inquiry');
        fpassthru($fp);
        fclose($fp);
    } elseif (file_exists($inq_file)) {
        readfile($inq_file);
    } else {
        echo "Timestamp,Source Channel,Full Name,Organisation,Business Email,Phone,Area of Interest,Preferred Method,Description\n";
    }
    exit;
}

// -------------------------------------------------------------
// Action: Get Dashboard Data (Inquiries + Telemetry + 3D Pie Data)
// -------------------------------------------------------------
if ($action === 'get_dashboard_data') {
    // 1. Parse Inquiries
    $inquiries = [];
    $category_counts = [];
    $inq_file = __DIR__ . '/inquiries_log.csv';

    if (cloudEnabled()||file_exists($inq_file)) {
        $fp = cloudEnabled()?cloudCsv('inquiry'):fopen($inq_file, 'r');
        $header = fgetcsv($fp);
        while (($row = fgetcsv($fp)) !== false) {
            if (empty(array_filter($row))) continue;
            $item = [
                'timestamp' => $row[0] ?? '',
                'channel' => $row[1] ?? 'Website Inquiry',
                'name' => $row[2] ?? '',
                'organization' => $row[3] ?? '',
                'email' => $row[4] ?? '',
                'phone' => $row[5] ?? '',
                'interest' => $row[6] ?? 'General',
                'preferred_method' => $row[7] ?? 'Email',
                'message' => $row[8] ?? ''
            ];
            $inquiries[] = $item;
            $cat = !empty($item['interest']) ? $item['interest'] : 'General Corporate Inquiry';
            $category_counts[$cat] = ($category_counts[$cat] ?? 0) + 1;
        }
        fclose($fp);
    }

    // Sort newest first
    $inquiries = array_reverse($inquiries);

    // 2. Parse Telemetry (Visitor Dwell Time & Section Share)
    $telem_file = __DIR__ . '/analytics_log.csv';
    $unique_visitors = [];
    $section_dwell_seconds = [
        'about' => 0,
        'services' => 0,
        'industries' => 0,
        'innovation' => 0,
        'contact' => 0
    ];
    $section_impressions = [
        'about' => 0,
        'services' => 0,
        'industries' => 0,
        'innovation' => 0,
        'contact' => 0
    ];
    $devices = ['desktop' => 0, 'tablet' => 0, 'mobile' => 0];

    if (cloudEnabled()||file_exists($telem_file)) {
        $fp = cloudEnabled()?cloudCsv('telemetry'):fopen($telem_file, 'r');
        $header = fgetcsv($fp);
        while (($row = fgetcsv($fp)) !== false) {
            if (empty(array_filter($row))) continue;
            $v_id = $row[1] ?? '';
            $sec = strtolower(trim($row[2] ?? 'about'));
            $dwell = intval($row[3] ?? 1);
            $dev = strtolower(trim($row[4] ?? 'desktop'));

            if (!empty($v_id)) {
                $unique_visitors[$v_id] = true;
            }

            if (isset($section_dwell_seconds[$sec])) {
                $section_dwell_seconds[$sec] += $dwell;
                $section_impressions[$sec]++;
            } else {
                $section_dwell_seconds[$sec] = ($section_dwell_seconds[$sec] ?? 0) + $dwell;
                $section_impressions[$sec] = ($section_impressions[$sec] ?? 0) + 1;
            }

            if (isset($devices[$dev])) {
                $devices[$dev]++;
            }
        }
        fclose($fp);
    }

    // Format section labels for 3D Pie Chart
    $section_display_names = [
        'services' => 'Services & Capabilities',
        'innovation' => 'Innovation & Virtual Sandbox',
        'industries' => 'Industries We Support',
        'about' => 'About Us / Vision',
        'contact' => 'Contact & Project Inquiry'
    ];

    $pie_section_data = [];
    $total_dwell = array_sum($section_dwell_seconds);
    if ($total_dwell > 0) {
        foreach ($section_dwell_seconds as $sec => $seconds) {
            $pie_section_data[] = [
                'name' => $section_display_names[$sec] ?? ucfirst($sec),
                'y' => round(($seconds / $total_dwell) * 100, 1),
                'seconds' => $seconds,
                'views' => $section_impressions[$sec] ?? 0
            ];
        }
    }
    $topSection='No visits yet';
    if($total_dwell>0){
        $key=array_search(max($section_dwell_seconds),$section_dwell_seconds,true);
        $topSection=$section_display_names[$key]??ucfirst($key);
    }

    // Format inquiries by category for 3D Pie Chart
    $pie_inquiries_data = [];
    $total_inq = count($inquiries);
    if ($total_inq > 0) {
        foreach ($category_counts as $cat => $cnt) {
            $pie_inquiries_data[] = [
                'name' => $cat,
                'y' => round(($cnt / $total_inq) * 100, 1),
                'count' => $cnt
            ];
        }
    }

    // Execute internal health status check
    $storage_ok = cloudEnabled() || is_writable(__DIR__);
    $php_version = phpversion();
    $is_https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['SERVER_PORT'] ?? 80) == 443;
    $health_score = 100;
    if (!$storage_ok) $health_score -= 30;

    echo json_encode([
        'success' => true,
        'timestamp' => date('Y-m-d H:i:s T'),
        'summary' => [
            'total_inquiries' => count($inquiries),
            'unique_visitors' => count($unique_visitors),
            'top_section' => $topSection,
            'health_score' => $health_score,
            'health_status' => ($health_score >= 90) ? 'HEALTHY' : 'WARNING'
        ],
        'inquiries' => $inquiries,
        'charts' => [
            'sections_3d' => $pie_section_data,
            'inquiries_3d' => $pie_inquiries_data,
            'devices' => $devices
        ]
    ]);
    exit;
}

// -------------------------------------------------------------
// Action: Get Audit Trail Dataset (+ Integrity Hash + Live Events)
// -------------------------------------------------------------
if ($action === 'get_audit_data') {
    $loaded = loadProtectedAuditDataset();
    if (!empty($loaded['error'])) {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => $loaded['error']]);
        exit;
    }
    logAuditEvent('audit_view', 'OK', 'Loaded repository audit trail dataset');
    $events = readAuditEvents(300);
    echo json_encode([
        'success' => true,
        'integrity_sha256' => $loaded['sha256'],
        'audit' => $loaded['dataset'],
        'live_events' => $events,
        'live_events_count' => count($events)
    ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

// -------------------------------------------------------------
// Action: Get Live IP-Tracked Access Events
// -------------------------------------------------------------
if ($action === 'get_audit_events') {
    $events = readAuditEvents(500);
    echo json_encode([
        'success' => true,
        'count' => count($events),
        'events' => $events
    ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

// -------------------------------------------------------------
// Action: Export Repository Audit Trail CSV (RFC-4180, Excel-ready)
// -------------------------------------------------------------
if ($action === 'export_audit_csv') {
    $loaded = loadProtectedAuditDataset();
    if (!empty($loaded['error'])) {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => $loaded['error']]);
        exit;
    }
    $dataset = $loaded['dataset'];
    logAuditEvent('audit_export_csv', 'OK', 'Downloaded audit trail CSV report');

    $filename = 'thrunox_repository_audit_trail_' . date('Ymd_His') . '.csv';
    header('Content-Type: text/csv; charset=UTF-8');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    header('X-Audit-SHA256: ' . $loaded['sha256']);

    $out = fopen('php://output', 'w');
    $csvSafe = static function ($value): string {
        $s = (string)$value;
        if ($s !== '' && in_array($s[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
            return "'" . $s;
        }
        return $s;
    };
    // UTF-8 BOM for clean Excel opening
    fwrite($out, "\xEF\xBB\xBF");
    fputcsv($out, [
        'Seq', 'Date (IST)', 'Time (IST)', 'Timestamp (UTC)', 'Type', 'Commit Hash', 'Short Hash',
        'Branch Scope', 'In HEAD (staging)', 'Author', 'Author Email', 'IP Address Status',
        'Category', 'Risk Level', 'Risk Justification', 'Subject', 'Audit Explanation',
        'Files Count', 'Insertions', 'Deletions', 'Evidence Status', 'Evidence Files', 'Changed Files'
    ]);
    foreach (($dataset['entries'] ?? []) as $entry) {
        $ev_files = [];
        foreach (($entry['screenshots'] ?? []) as $shot) {
            $ev_files[] = ($shot['provenance_label'] ?? '') . ': ' . ($shot['name'] ?? '');
        }
        $ch_files = [];
        foreach (($entry['files'] ?? []) as $f) {
            $ch_files[] = ($f['status'] ?? '') . ' ' . ($f['path'] ?? '');
        }
        fputcsv($out, array_map($csvSafe, [
            $entry['seq'] ?? '',
            $entry['date'] ?? '',
            $entry['time_ist'] ?? '',
            $entry['timestamp_utc'] ?? '',
            $entry['type'] ?? '',
            $entry['hash'] ?? '',
            $entry['short_hash'] ?? '',
            $entry['branch'] ?? '',
            !empty($entry['in_head']) ? 'Yes' : 'No',
            $entry['author'] ?? '',
            $entry['email'] ?? '',
            $entry['ip_address'] ?? 'Not recorded in Git history',
            $entry['category'] ?? '',
            $entry['risk'] ?? '',
            $entry['risk_reason'] ?? '',
            $entry['subject'] ?? '',
            $entry['explanation'] ?? '',
            $entry['files_count'] ?? 0,
            $entry['insertions'] ?? 0,
            $entry['deletions'] ?? 0,
            $entry['screenshot_status'] ?? 'not_archived',
            implode(' | ', $ev_files),
            implode(' | ', $ch_files)
        ]));
    }
    fclose($out);
    exit;
}

// -------------------------------------------------------------
// Action: Export Repository Audit Trail JSON (SIEM / GRC ready)
// -------------------------------------------------------------
if ($action === 'export_audit_json') {
    $loaded = loadProtectedAuditDataset();
    if (!empty($loaded['error'])) {
        http_response_code(500);
        echo json_encode(['success' => false, 'error' => $loaded['error']]);
        exit;
    }
    logAuditEvent('audit_export_json', 'OK', 'Downloaded audit trail JSON report');

    $filename = 'thrunox_repository_audit_trail_' . date('Ymd_His') . '.json';
    $events = readAuditEvents(500);
    $report = [
        'report_type' => 'Thrunox Repository Audit Trail & Cybersecurity Evidence Export',
        'exported_at_utc' => gmdate('Y-m-d H:i:s \U\T\C'),
        'dataset_sha256' => $loaded['sha256'],
        'exported_by_ip' => getClientIpInfo(),
        'metadata' => $loaded['dataset']['metadata'] ?? [],
        'summary' => $loaded['dataset']['summary'] ?? [],
        'entries' => $loaded['dataset']['entries'] ?? [],
        'evidence_gallery' => $loaded['dataset']['gallery'] ?? [],
        'live_admin_access_events' => $events
    ];
    header('Content-Type: application/json; charset=UTF-8');
    header('Content-Disposition: attachment; filename="' . $filename . '"');
    header('X-Audit-SHA256: ' . $loaded['sha256']);
    echo json_encode($report, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

// -------------------------------------------------------------
// Action: Stream Protected Audit Screenshot (allowlist verified)
// -------------------------------------------------------------
if ($action === 'audit_screenshot') {
    $file_key = trim((string)($_GET['file'] ?? ''));
    $loaded = loadProtectedAuditDataset();
    $allowed = $loaded['dataset']['allowed_screenshots'] ?? [];
    if ($file_key === '' || !isset($allowed[$file_key])) {
        http_response_code(404);
        echo json_encode(['success' => false, 'error' => 'Screenshot evidence not found.']);
        exit;
    }
    if(cloudEnabled()||!is_file(dirname(__DIR__).'/'.$allowed[$file_key])){
        $map=require __DIR__.'/legacy-hashes.php';
        if(!isset($map[$file_key])){http_response_code(404);exit;}
        require_once __DIR__.'/operations-helpers.php';
        require_once __DIR__.'/audit-package.php';
        session_write_close();
        serveAuditPackage($map[$file_key]);
    }
    $public_root = realpath(dirname(__DIR__));
    $target = realpath(dirname(__DIR__) . '/' . $allowed[$file_key]);
    if ($public_root === false || $target === false || strpos($target, $public_root) !== 0 || !is_file($target)) {
        http_response_code(404);
        echo json_encode(['success' => false, 'error' => 'Evidence file unavailable.']);
        exit;
    }
    $ext = strtolower(pathinfo($target, PATHINFO_EXTENSION));
    $mime_map = [
        'webp' => 'image/webp',
        'png' => 'image/png',
        'jpg' => 'image/jpeg',
        'jpeg' => 'image/jpeg'
    ];
    $mime = $mime_map[$ext] ?? 'application/octet-stream';
    header('Content-Type: ' . $mime);
    header('Content-Length: ' . filesize($target));
    header('Cache-Control: private, max-age=3600');
    header('X-Content-Type-Options: nosniff');
    readfile($target);
    exit;
}

http_response_code(400);
echo json_encode(['success' => false, 'error' => 'Unknown action requested.']);
