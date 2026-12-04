<?php
declare(strict_types=1);

/**
 * Thrunox DDE — Proposed Pricing Calculation Sandbox Adapter (M1.3)
 *
 * Architectural boundary:
 * - Normalises and validates non-document stamping metadata server-side.
 * - Calls external client-supplied Pricing Sandbox when PRICING_SANDBOX_URL is configured.
 * - When sandbox URL/credentials are pending handover, returns a clearly labeled
 *   testing-only placeholder response without inventing legal state stamp duty rules.
 * - Never receives PDF document bytes and never triggers payment or execution.
 */

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed. Use POST.']);
    exit;
}

$raw = file_get_contents('php://input', false, null, 0, 16384);
$input = json_decode($raw ?: '', true);
if (!is_array($input)) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON request payload.']);
    exit;
}

$allowedStates = [
    'KA' => 'Karnataka',
    'MH' => 'Maharashtra',
    'DL' => 'Delhi',
    'TN' => 'Tamil Nadu',
    'TS' => 'Telangana',
    'UP' => 'Uttar Pradesh',
    'GJ' => 'Gujarat',
    'OTHER' => 'Other Indian State / UT',
];

$allowedCategories = [
    'agreement' => 'General Agreement',
    'lease' => 'Lease / Rent Agreement',
    'affidavit' => 'Affidavit',
    'poa' => 'Power of Attorney',
    'indemnity' => 'Indemnity Bond',
    'nda' => 'NDA / Service Contract',
    'other' => 'Other Instrument',
];

$allowedModes = ['e_stamp', 'combined_preview'];

$stateCode = strtoupper(trim((string)($input['state_code'] ?? '')));
$category = strtolower(trim((string)($input['document_category'] ?? '')));
$mode = strtolower(trim((string)($input['execution_mode'] ?? 'e_stamp')));
$fingerprint = strtolower(trim((string)($input['document_fingerprint'] ?? '')));
$pages = (int)($input['pages'] ?? 0);
$considerationMinor = (int)($input['consideration_minor'] ?? 0);

if (!array_key_exists($stateCode, $allowedStates)) {
    http_response_code(422);
    echo json_encode(['error' => 'Select a valid State / UT.']);
    exit;
}
if (!array_key_exists($category, $allowedCategories)) {
    http_response_code(422);
    echo json_encode(['error' => 'Select a valid document category.']);
    exit;
}
if (!in_array($mode, $allowedModes, true)) {
    $mode = 'e_stamp';
}
if (!preg_match('/^[0-9a-f]{64}$/', $fingerprint)) {
    http_response_code(422);
    echo json_encode(['error' => 'Review a local PDF before requesting an estimate.']);
    exit;
}
if ($considerationMinor < 0) {
    http_response_code(422);
    echo json_encode(['error' => 'Consideration value cannot be negative.']);
    exit;
}

$normalized = [
    'state_code' => $stateCode,
    'state_name' => $allowedStates[$stateCode],
    'document_category' => $category,
    'document_category_label' => $allowedCategories[$category],
    'execution_mode' => $mode,
    'consideration_minor' => $considerationMinor,
    'pages' => max(1, min(300, $pages)),
    'document_fingerprint' => $fingerprint,
];

$sandboxUrl = trim((string)(getenv('PRICING_SANDBOX_URL') ?: ''));
$sandboxKey = trim((string)(getenv('PRICING_SANDBOX_API_KEY') ?: ''));

if ($sandboxUrl !== '' && preg_match('~^https://~i', $sandboxUrl) && function_exists('curl_init')) {
    $ch = curl_init($sandboxUrl);
    $headers = ['Content-Type: application/json', 'Accept: application/json'];
    if ($sandboxKey !== '') {
        $headers[] = 'Authorization: Bearer ' . $sandboxKey;
    }
    curl_setopt_array($ch, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => json_encode($normalized),
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 10,
        CURLOPT_CONNECTTIMEOUT => 5,
    ]);
    $respBody = curl_exec($ch);
    $status = (int)curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlErr = curl_error($ch);
    curl_close($ch);

    if ($respBody !== false && $status >= 200 && $status < 300) {
        $parsed = json_decode($respBody, true);
        if (is_array($parsed)) {
            echo json_encode([
                'sandbox_configured' => true,
                'status' => 'sandbox_estimate_received',
                'source' => 'external_pricing_sandbox',
                'normalized_inputs' => $normalized,
                'sandbox_response' => $parsed,
                'note' => 'Applicable estimate returned by configured pricing sandbox. Payment and issuance remain separate verified steps.',
            ]);
            exit;
        }
    }

    http_response_code(502);
    echo json_encode([
        'sandbox_configured' => true,
        'status' => 'sandbox_unavailable',
        'error' => 'Configured pricing sandbox could not be reached cleanly.',
        'detail' => $curlErr ?: ('HTTP ' . $status),
    ]);
    exit;
}

// External Pricing Sandbox URL/credentials pending client handover:
// Return clearly labeled testing-only placeholder without inventing legal duty rules.
echo json_encode([
    'sandbox_configured' => false,
    'status' => 'sandbox_pending_testing_placeholder',
    'source' => 'testing_placeholder',
    'normalized_inputs' => $normalized,
    'breakdown' => [
        'estimated_duty_minor' => 10000,
        'service_fee_minor' => 2500,
        'total_minor' => 12500,
        'currency' => 'INR',
    ],
    'note' => 'External pricing sandbox URL and credentials are pending client handover. This breakdown is for staging UI testing only — not legal stamp duty.',
]);
