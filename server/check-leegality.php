<?php
declare(strict_types=1);

namespace Nox\Leegality;

require_once __DIR__ . '/leegality.php';

// Only emit a fixed status. No provider payload, contact details or credentials.
$result = checkSandbox((string)getenv('LEEGALITY_SANDBOX_AUTH_TOKEN'), searchSandbox(...));
fwrite(STDERR, 'NOX Leegality sandbox: ' . $result . PHP_EOL);
$configured = getenv('LEEGALITY_SANDBOX_WORKFLOW_ID') === '2ZAhFRa' && (string)getenv('STAGING_ADMIN_PIN') !== '';
fwrite(STDERR, 'NOX sandbox workflow config: ' . ($configured ? 'ready' : 'check_settings') . PHP_EOL);
exit($result === 'connected' ? 0 : 1);
