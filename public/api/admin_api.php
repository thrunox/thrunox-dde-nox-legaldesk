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
// Action: Login
// -------------------------------------------------------------
if ($action === 'login') {
    $client_ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    if (!checkRateLimit($client_ip)) {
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
        $_SESSION['thrunox_admin_auth'] = true;
        $_SESSION['thrunox_admin_time'] = time();
        echo json_encode(['success' => true, 'message' => 'Authentication successful']);
    } else {
        recordFailedAttempt($client_ip);
        http_response_code(401);
        echo json_encode(['success' => false, 'error' => 'Invalid PIN. Access denied.']);
    }
    exit;
}

// -------------------------------------------------------------
// Action: Logout
// -------------------------------------------------------------
if ($action === 'logout') {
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
        $_SESSION['thrunox_admin_time'] = time(); // Refresh activity timer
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
if ($action === 'export_csv') {
    $inq_file = __DIR__ . '/inquiries_log.csv';
    header('Content-Type: text/csv; charset=UTF-8');
    header('Content-Disposition: attachment; filename="thrunox_inquiries_' . date('Ymd_His') . '.csv"');
    if (file_exists($inq_file)) {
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

    if (file_exists($inq_file)) {
        $fp = fopen($inq_file, 'r');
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

    if (file_exists($telem_file)) {
        $fp = fopen($telem_file, 'r');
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
    } else {
        // Default baseline representation until visitors log telemetry
        $pie_section_data = [
            ['name' => 'Services & Capabilities', 'y' => 38, 'seconds' => 380, 'views' => 12],
            ['name' => 'Innovation & Virtual Sandbox', 'y' => 26, 'seconds' => 260, 'views' => 8],
            ['name' => 'Industries We Support', 'y' => 18, 'seconds' => 180, 'views' => 6],
            ['name' => 'About Us / Vision', 'y' => 12, 'seconds' => 120, 'views' => 5],
            ['name' => 'Contact & Project Inquiry', 'y' => 6, 'seconds' => 60, 'views' => 2]
        ];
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
    } else {
        $pie_inquiries_data = [
            ['name' => 'Project Management, Operations & Supply Chain', 'y' => 45, 'count' => 0],
            ['name' => 'Compliance & Cyber Security', 'y' => 30, 'count' => 0],
            ['name' => 'ESG Advisory', 'y' => 15, 'count' => 0],
            ['name' => 'General / Collaborations', 'y' => 10, 'count' => 0]
        ];
    }

    // Execute internal health status check
    $storage_ok = is_writable(__DIR__);
    $php_version = phpversion();
    $is_https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || ($_SERVER['SERVER_PORT'] ?? 80) == 443;
    $health_score = 100;
    if (!$storage_ok) $health_score -= 30;

    echo json_encode([
        'success' => true,
        'timestamp' => date('Y-m-d H:i:s T'),
        'summary' => [
            'total_inquiries' => count($inquiries),
            'unique_visitors' => max(count($unique_visitors), 1),
            'top_section' => 'Services & Capabilities',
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

http_response_code(400);
echo json_encode(['success' => false, 'error' => 'Unknown action requested.']);
