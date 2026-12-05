<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

function pricing_error(int $status, string $message): never
{
    http_response_code($status);
    echo json_encode(['error' => $message]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    pricing_error(405, 'Method not allowed.');
}

$authorization = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
if (!preg_match('/^Bearer [A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/D', $authorization)) {
    pricing_error(401, 'Sign in again, then reopen your saved draft.');
}

$input = json_decode(file_get_contents('php://input', false, null, 0, 2048) ?: '', true);
$id = $input['draft_id'] ?? null;
$revision = $input['revision'] ?? null;
$fingerprint = $input['document_fingerprint'] ?? null;

if (!is_string($id) || !preg_match('/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/D', $id)
    || !is_int($revision) || $revision < 1 || $revision >= 2147483647
    || !is_string($fingerprint) || !preg_match('/^[0-9a-f]{64}$/D', $fingerprint)) {
    pricing_error(422, 'Save your draft and review the PDF before requesting a price.');
}

// M1 has no approved provider response contract. Keep configured providers
// unavailable until their pricing can be validated and saved end to end.
if (trim(getenv('PRICING_SANDBOX_URL') ?: '') !== '') {
    pricing_error(503, 'Pricing unavailable');
}

$url = rtrim(getenv('SUPABASE_URL') ?: '', '/');
$key = getenv('SUPABASE_PUBLISHABLE_KEY') ?: '';
if (!preg_match('~^https://[a-z0-9-]+\.supabase\.co$~D', $url)
    || !preg_match('/^sb_publishable_[A-Za-z0-9_-]+$/D', $key)) {
    pricing_error(503, 'Pricing unavailable');
}

// Reuse the customer's JWT so the write goes through the existing owner RLS.
$query = http_build_query([
    'id' => 'eq.' . $id,
    'revision' => 'eq.' . $revision,
    'select' => 'id,revision,document_fingerprint,estimate',
]);
$context = stream_context_create(['http' => [
    'method' => 'PATCH',
    'header' => [
        'Authorization: ' . $authorization,
        'apikey: ' . $key,
        'Content-Type: application/json',
        'Prefer: return=representation',
    ],
    'content' => json_encode(['document_fingerprint' => $fingerprint, 'request_estimate' => true]),
    'timeout' => 10,
    'follow_location' => 0,
    'ignore_errors' => true,
]]);
$body = @file_get_contents($url . '/rest/v1/estamp_drafts?' . $query, false, $context, 0, 8192);
$status = (int)(explode(' ', $http_response_header[0] ?? '')[1] ?? 0);
if ($status === 401) {
    pricing_error(401, 'Sign in again, then reopen your saved draft.');
}
if ($status !== 200 || $body === false) {
    pricing_error(503, 'Pricing unavailable');
}
$rows = json_decode($body, true);
if ($rows === []) {
    pricing_error(409, 'Draft changed or is unavailable. Reopen it before calculating.');
}
$saved = $rows[0] ?? null;
if (($saved['estimate']['source'] ?? null) !== 'testing_placeholder') {
    pricing_error(503, 'Pricing unavailable');
}

echo json_encode($saved);
