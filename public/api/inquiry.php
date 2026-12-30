<?php
/**
 * Thrunox Systems — Unified Inquiry & Lead Handler
 * 
 * Handles submissions from:
 * 1. Quick Inquiry Modal (Website)
 * 2. Send an Enquiry (Contact Us Tab)
 * 3. WhatsApp Fast Inquiry Flow
 * 
 * Primary Email: contact@thrunoxsystems.in
 * CC Email: thrunoxsystems@gmail.com
 * Private Supabase staging storage, optional Sheets forwarding and local test CSV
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

// Read raw JSON input or POST form fields
$raw_input = file_get_contents('php://input');
$data = json_decode($raw_input, true);
if (!$data || !is_array($data)) {
    $data = $_POST;
}

$name = trim($data['name'] ?? 'Not Specified');
$organization = trim($data['organization'] ?? ($data['org'] ?? 'Not Specified'));
$email = trim($data['email'] ?? 'Not Specified');
$phone = trim($data['phone'] ?? 'Not Specified');
$interest = trim($data['interest'] ?? 'General Corporate Inquiry');
$message = trim($data['message'] ?? ($data['desc'] ?? ''));
$preferred_method = trim($data['preferred_method'] ?? ($data['contactMethod'] ?? 'Email'));
$channel = trim($data['channel'] ?? 'Website Inquiry');
$timestamp = date('Y-m-d H:i:s T');

if (empty($name) && empty($email) && empty($phone) && empty($message)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'error' => 'Empty inquiry submission.']);
    exit;
}

// 1. Email transmission to contact@thrunoxsystems.in with CC to thrunoxsystems@gmail.com
$to = "contact@thrunoxsystems.in";
$cc = "thrunoxsystems@gmail.com";
$subject = "[Website Lead: {$channel}] {$interest} - {$name}" . ($organization !== 'Not Specified' ? " ({$organization})" : "");

$email_body = "========================================================\n";
$email_body .= "THRUNOX SYSTEMS — NEW INQUIRY SUBMISSION\n";
$email_body .= "========================================================\n\n";
$email_body .= "Timestamp:                {$timestamp}\n";
$email_body .= "Submission Channel:       {$channel}\n";
$email_body .= "Full Name:                {$name}\n";
$email_body .= "Organisation / Company:   {$organization}\n";
$email_body .= "Business Email:           {$email}\n";
$email_body .= "Phone / WhatsApp:         {$phone}\n";
$email_body .= "Area of Interest:         {$interest}\n";
$email_body .= "Preferred Contact Method: {$preferred_method}\n\n";
$email_body .= "Description of Requirement:\n";
$email_body .= "--------------------------------------------------------\n";
$email_body .= "{$message}\n";
$email_body .= "--------------------------------------------------------\n\n";
$email_body .= "Routing: Primary to contact@thrunoxsystems.in | CC to thrunoxsystems@gmail.com\n";

$headers = [
    "From: Thrunox Website <no-reply@thrunoxsystems.in>",
    "Reply-To: " . ($email !== 'Not Specified' ? "{$name} <{$email}>" : "no-reply@thrunoxsystems.in"),
    "Cc: {$cc}",
    "X-Mailer: PHP/" . phpversion(),
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8"
];

// Staging captures inquiries locally.

// 2. Canonical Persistence: Append to persistent CSV buffer
$log_file = __DIR__ . '/inquiries_log.csv';
$file_exists = file_exists($log_file);
require_once __DIR__.'/cloud.php';
if(cloudEnabled()&&!cloudAdd('inquiry',[$timestamp,$channel,$name,$organization,$email,$phone,$interest,$preferred_method,$message]))cloudFail();
$fp = cloudEnabled()?false:@fopen($log_file, 'a');
if ($fp) {
    if (!$file_exists || filesize($log_file) === 0) {
        // Write canonical header row matching specification
        fputcsv($fp, [
            'Timestamp',
            'Source Channel',
            'Full Name',
            'Organisation / Company',
            'Business Email',
            'Phone / WhatsApp',
            'Service or Solution Interest',
            'Preferred Contact Method',
            'Description of Requirement'
        ]);
    }
    fputcsv($fp, [
        $timestamp,
        $channel,
        $name,
        $organization,
        $email,
        $phone,
        $interest,
        $preferred_method,
        $message
    ]);
    fclose($fp);
}

// 3. Optional Google Sheets Webhook Relay
$google_sheet_webhook = getenv('GOOGLE_SHEET_WEBHOOK_URL') ?: '';
if (!empty($google_sheet_webhook)) {
    $payload = json_encode([
        'timestamp' => $timestamp,
        'channel' => $channel,
        'name' => $name,
        'organization' => $organization,
        'email' => $email,
        'phone' => $phone,
        'interest' => $interest,
        'preferred_method' => $preferred_method,
        'message' => $message
    ]);
    @file_get_contents($google_sheet_webhook, false, stream_context_create([
        'http' => [
            'method'  => 'POST',
            'header'  => "Content-Type: application/json\r\n",
            'content' => $payload,
            'timeout' => 5
        ]
    ]));
}

require_once __DIR__.'/activity-store.php';
activityWrite($channel==='Enterprise Support Desk'?'Support':'Contact','Inquiry received');
echo json_encode([
    'success' => true,
    'message' => 'Your test inquiry has been recorded on staging.',
    'timestamp' => $timestamp,
    'channel' => $channel
]);
