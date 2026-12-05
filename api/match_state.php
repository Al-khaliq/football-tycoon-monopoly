<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

$pdo = getDbConnection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $matchCode = isset($_GET['match_code']) ? strtoupper(trim((string) $_GET['match_code'])) : '';

    if ($matchCode !== '') {
        $stmt = $pdo->prepare(
            'SELECT
                match_code,
                match_name,
                status,
                current_turn,
                turn_number,
                players_json,
                board_state_json,
                game_log_json,
                settings_json,
                winner_name,
                created_at,
                updated_at
             FROM matches
             WHERE match_code = :code
             LIMIT 1'
        );
        $stmt->execute([':code' => $matchCode]);
        $row = $stmt->fetch();

        if (!$row) {
            sendError('Match not found.', 404);
        }

        sendJson([
            'ok' => true,
            'match' => [
                'match_code' => $row['match_code'],
                'match_name' => $row['match_name'],
                'status' => $row['status'],
                'current_turn' => (int) $row['current_turn'],
                'turn_number' => (int) $row['turn_number'],
                'players' => json_decode((string) $row['players_json'], true) ?: [],
                'board_state' => json_decode((string) $row['board_state_json'], true) ?: [],
                'game_log' => json_decode((string) $row['game_log_json'], true) ?: [],
                'settings' => json_decode((string) $row['settings_json'], true) ?: [],
                'winner_name' => $row['winner_name'],
                'created_at' => $row['created_at'],
                'updated_at' => $row['updated_at'],
            ],
        ]);
    }

    // List recent matches
    $stmt = $pdo->query(
        'SELECT
            match_code,
            match_name,
            status,
            current_turn,
            turn_number,
            winner_name,
            JSON_LENGTH(players_json) AS player_count,
            updated_at
         FROM matches
         ORDER BY updated_at DESC
         LIMIT 12'
    );

    $matches = array_map(static function (array $row): array {
        return [
            'match_code' => $row['match_code'],
            'match_name' => $row['match_name'],
            'status' => $row['status'],
            'current_turn' => (int) $row['current_turn'],
            'turn_number' => (int) $row['turn_number'],
            'player_count' => (int) $row['player_count'],
            'winner_name' => $row['winner_name'],
            'updated_at' => $row['updated_at'],
        ];
    }, $stmt->fetchAll());

    sendJson([
        'ok' => true,
        'matches' => $matches,
    ]);
}

if ($method === 'POST') {
    $body = readJsonBody();
    $action = (string) ($body['action'] ?? 'save');

    if ($action === 'delete') {
        $matchCode = strtoupper(trim((string) ($body['match_code'] ?? '')));
        if ($matchCode === '' || !preg_match('/^[A-Z0-9]{4,16}$/', $matchCode)) {
            sendError('Valid match_code is required to delete a match.', 400);
        }
        $stmt = $pdo->prepare('DELETE FROM matches WHERE match_code = :code');
        $stmt->execute([':code' => $matchCode]);
        sendJson([
            'ok' => true,
            'action' => 'delete',
            'match_code' => $matchCode,
            'deleted' => $stmt->rowCount(),
        ]);
    }

    if ($action === 'clear_all') {
        $deleted = $pdo->exec('DELETE FROM matches');
        sendJson([
            'ok' => true,
            'action' => 'clear_all',
            'deleted' => (int) $deleted,
        ]);
    }

    $players = $body['players'] ?? null;
    $boardState = $body['board_state'] ?? null;
    $gameLog = $body['game_log'] ?? [];
    $settings = $body['settings'] ?? [];
    $currentTurn = max(0, (int) ($body['current_turn'] ?? 0));
    $turnNumber = max(1, (int) ($body['turn_number'] ?? 1));
    $matchName = mb_substr(trim((string) ($body['match_name'] ?? 'European Cup Match')), 0, 100);
    $status = in_array(($body['status'] ?? 'active'), ['active', 'finished'], true)
        ? (string) $body['status']
        : 'active';
    $winnerName = isset($body['winner_name']) && $body['winner_name'] !== null
        ? mb_substr(trim((string) $body['winner_name']), 0, 80)
        : null;

    if (!is_array($players) || !is_array($boardState)) {
        sendError('players and board_state payloads must be JSON arrays/objects.', 400);
    }

    $playersJson = json_encode($players, JSON_UNESCAPED_UNICODE);
    $boardStateJson = json_encode($boardState, JSON_UNESCAPED_UNICODE);
    $gameLogJson = json_encode(is_array($gameLog) ? array_slice($gameLog, 0, 120) : [], JSON_UNESCAPED_UNICODE);
    $settingsJson = json_encode(is_array($settings) ? $settings : [], JSON_UNESCAPED_UNICODE);

    if ($playersJson === false || $boardStateJson === false || $gameLogJson === false || $settingsJson === false) {
        sendError('Failed to encode match JSON state.', 400);
    }

    if ($action === 'create') {
        $matchCode = isset($body['match_code']) && preg_match('/^[A-Z0-9]{4,16}$/', (string) $body['match_code'])
            ? (string) $body['match_code']
            : strtoupper(bin2hex(random_bytes(4)));

        $stmt = $pdo->prepare(
            'INSERT INTO matches (
                match_code, match_name, status, current_turn, turn_number,
                players_json, board_state_json, game_log_json, settings_json, winner_name
             ) VALUES (
                :code, :name, :status, :current_turn, :turn_number,
                :players_json, :board_state_json, :game_log_json, :settings_json, :winner_name
             )
             ON DUPLICATE KEY UPDATE
                match_name = VALUES(match_name),
                status = VALUES(status),
                current_turn = VALUES(current_turn),
                turn_number = VALUES(turn_number),
                players_json = VALUES(players_json),
                board_state_json = VALUES(board_state_json),
                game_log_json = VALUES(game_log_json),
                settings_json = VALUES(settings_json),
                winner_name = VALUES(winner_name)'
        );
        $stmt->execute([
            ':code' => $matchCode,
            ':name' => $matchName ?: 'European Cup Match',
            ':status' => $status,
            ':current_turn' => $currentTurn,
            ':turn_number' => $turnNumber,
            ':players_json' => $playersJson,
            ':board_state_json' => $boardStateJson,
            ':game_log_json' => $gameLogJson,
            ':settings_json' => $settingsJson,
            ':winner_name' => $winnerName,
        ]);

        sendJson([
            'ok' => true,
            'match_code' => $matchCode,
            'status' => $status,
        ], 201);
    }

    // Save or finish existing match (upsert safely by match_code)
    $matchCode = strtoupper(trim((string) ($body['match_code'] ?? '')));
    if ($matchCode === '' || !preg_match('/^[A-Z0-9]{4,16}$/', $matchCode)) {
        sendError('Valid match_code is required to save a match.', 400);
    }

    $stmt = $pdo->prepare(
        'INSERT INTO matches (
            match_code, match_name, status, current_turn, turn_number,
            players_json, board_state_json, game_log_json, settings_json, winner_name
         ) VALUES (
            :code, :name, :status, :current_turn, :turn_number,
            :players_json, :board_state_json, :game_log_json, :settings_json, :winner_name
         )
         ON DUPLICATE KEY UPDATE
            match_name = VALUES(match_name),
            status = VALUES(status),
            current_turn = VALUES(current_turn),
            turn_number = VALUES(turn_number),
            players_json = VALUES(players_json),
            board_state_json = VALUES(board_state_json),
            game_log_json = VALUES(game_log_json),
            settings_json = VALUES(settings_json),
            winner_name = VALUES(winner_name)'
    );
    $stmt->execute([
        ':code' => $matchCode,
        ':name' => $matchName ?: 'European Cup Match',
        ':status' => $status,
        ':current_turn' => $currentTurn,
        ':turn_number' => $turnNumber,
        ':players_json' => $playersJson,
        ':board_state_json' => $boardStateJson,
        ':game_log_json' => $gameLogJson,
        ':settings_json' => $settingsJson,
        ':winner_name' => $winnerName,
    ]);

    sendJson([
        'ok' => true,
        'match_code' => $matchCode,
        'status' => $status,
        'saved_at' => gmdate('c'),
    ]);
}

if ($method === 'DELETE') {
    $body = [];
    $raw = file_get_contents('php://input');
    if (is_string($raw) && trim($raw) !== '') {
        $decoded = json_decode($raw, true);
        if (is_array($decoded)) {
            $body = $decoded;
        }
    }
    $action = (string) ($body['action'] ?? ($_GET['action'] ?? 'delete'));
    if ($action === 'clear_all') {
        $deleted = $pdo->exec('DELETE FROM matches');
        sendJson([
            'ok' => true,
            'action' => 'clear_all',
            'deleted' => (int) $deleted,
        ]);
    }

    $matchCode = strtoupper(trim((string) ($_GET['match_code'] ?? ($body['match_code'] ?? ''))));
    if ($matchCode === '' || !preg_match('/^[A-Z0-9]{4,16}$/', $matchCode)) {
        sendError('Valid match_code is required to delete a match.', 400);
    }

    $stmt = $pdo->prepare('DELETE FROM matches WHERE match_code = :code');
    $stmt->execute([':code' => $matchCode]);

    sendJson([
        'ok' => true,
        'action' => 'delete',
        'match_code' => $matchCode,
        'deleted' => $stmt->rowCount(),
    ]);
}

sendError('Method not allowed. Use GET, POST, or DELETE.', 405);
