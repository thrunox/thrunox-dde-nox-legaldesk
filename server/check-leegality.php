<?php
declare(strict_types=1);

namespace Nox\Leegality;

require_once __DIR__ . '/leegality.php';

// Only emit a fixed status. No provider payload, contact details or credentials.
$result = checkSandbox((string)getenv('LEEGALITY_SANDBOX_AUTH_TOKEN'), searchSandbox(...));
fwrite(STDERR, 'NOX Leegality sandbox: ' . $result . PHP_EOL);
exit($result === 'connected' ? 0 : 1);
