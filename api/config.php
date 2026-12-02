<?php
declare(strict_types=1);

/**
 * Football Tycoon Monopoly - Database Configuration & JSON Response Helpers
 * Requires PHP 8.0+ with PDO MySQL extension.
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

/**
 * Emit a JSON payload and terminate execution.
 *
 * @param array<string, mixed> $payload
 */
function sendJson(array $payload, int $statusCode = 200): never
{
    http_response_code($statusCode);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

/**
 * Emit a standardized JSON error response.
 */
function sendError(string $message, int $statusCode = 500, ?string $detail = null): never
{
    $error = [
        'ok' => false,
        'error' => $message,
    ];
    if ($detail !== null && $detail !== '') {
        $error['detail'] = $detail;
    }
    sendJson($error, $statusCode);
}

set_exception_handler(static function (Throwable $e): never {
    $code = ($e instanceof InvalidArgumentException) ? 400 : 500;
    sendError('Server error while processing request.', $code, $e->getMessage());
});

/**
 * Return a singleton PDO connection to the football_monopoly MySQL database.
 */
function getDbConnection(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $host = getenv('FM_DB_HOST') ?: '127.0.0.1';
    $port = getenv('FM_DB_PORT') ?: '3306';
    $dbname = getenv('FM_DB_NAME') ?: 'football_monopoly';
    $user = getenv('FM_DB_USER') ?: 'root';
    $pass = getenv('FM_DB_PASS') !== false ? (string) getenv('FM_DB_PASS') : '';

    $dsn = sprintf('mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4', $host, $port, $dbname);

    try {
        $pdo = new PDO($dsn, $user, $pass, [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    } catch (PDOException $e) {
        sendError('Database connection unavailable.', 503, $e->getMessage());
    }

    return $pdo;
}

/**
 * Parse and validate a JSON request body.
 *
 * @return array<string, mixed>
 */
function readJsonBody(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }

    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        sendError('Invalid JSON payload.', 400);
    }

    return $decoded;
}
