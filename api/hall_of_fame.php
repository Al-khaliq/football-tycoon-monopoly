<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

$pdo = getDbConnection();
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    $limit = isset($_GET['limit']) ? min(50, max(1, (int) $_GET['limit'])) : 15;

    $stmt = $pdo->prepare(
        'SELECT
            id,
            manager_name,
            club_badge,
            team_color,
            difficulty_mode,
            total_wealth,
            clubs_owned,
            turns_played,
            win_reason,
            match_code,
            achieved_at
         FROM hall_of_fame
         ORDER BY total_wealth DESC, turns_played ASC, achieved_at DESC
         LIMIT :lim'
    );
    $stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
    $stmt->execute();

    $entries = array_map(static function (array $row): array {
        return [
            'id' => (int) $row['id'],
            'manager_name' => $row['manager_name'],
            'club_badge' => $row['club_badge'],
            'team_color' => $row['team_color'],
            'difficulty_mode' => $row['difficulty_mode'],
            'total_wealth' => (int) $row['total_wealth'],
            'clubs_owned' => (int) $row['clubs_owned'],
            'turns_played' => (int) $row['turns_played'],
            'win_reason' => $row['win_reason'],
            'match_code' => $row['match_code'],
            'achieved_at' => $row['achieved_at'],
        ];
    }, $stmt->fetchAll());

    sendJson([
        'ok' => true,
        'entries' => $entries,
    ]);
}

if ($method === 'POST') {
    $body = readJsonBody();

    $managerName = mb_substr(trim((string) ($body['manager_name'] ?? '')), 0, 60);
    if ($managerName === '') {
        sendError('manager_name is required.', 400);
    }

    $clubBadge = preg_replace('/[^a-zA-Z0-9_-]/', '', (string) ($body['club_badge'] ?? 'trophy')) ?: 'trophy';
    $teamColor = preg_match('/^#[0-9A-Fa-f]{6}$/', (string) ($body['team_color'] ?? ''))
        ? (string) $body['team_color']
        : '#10B981';
    $difficultyMode = mb_substr(trim((string) ($body['difficulty_mode'] ?? 'Normal')), 0, 32);
    $totalWealth = max(0, (int) ($body['total_wealth'] ?? 0));
    $clubsOwned = max(0, min(40, (int) ($body['clubs_owned'] ?? 0)));
    $turnsPlayed = max(1, (int) ($body['turns_played'] ?? 1));
    $winReason = mb_substr(trim((string) ($body['win_reason'] ?? 'Last Tycoon Standing')), 0, 80);
    $matchCode = isset($body['match_code'])
        ? strtoupper(preg_replace('/[^A-Za-z0-9]/', '', (string) $body['match_code']))
        : null;

    $stmt = $pdo->prepare(
        'INSERT INTO hall_of_fame (
            manager_name, club_badge, team_color, difficulty_mode,
            total_wealth, clubs_owned, turns_played, win_reason, match_code
         ) VALUES (
            :manager_name, :club_badge, :team_color, :difficulty_mode,
            :total_wealth, :clubs_owned, :turns_played, :win_reason, :match_code
         )'
    );

    $stmt->execute([
        ':manager_name' => $managerName,
        ':club_badge' => mb_substr($clubBadge, 0, 32),
        ':team_color' => $teamColor,
        ':difficulty_mode' => $difficultyMode ?: 'Normal',
        ':total_wealth' => $totalWealth,
        ':clubs_owned' => $clubsOwned,
        ':turns_played' => $turnsPlayed,
        ':win_reason' => $winReason ?: 'Last Tycoon Standing',
        ':match_code' => $matchCode ? mb_substr($matchCode, 0, 16) : null,
    ]);

    sendJson([
        'ok' => true,
        'id' => (int) $pdo->lastInsertId(),
    ], 201);
}

sendError('Method not allowed. Use GET or POST.', 405);
