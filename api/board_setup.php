<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    sendError('Method not allowed. Use GET.', 405);
}

$pdo = getDbConnection();

$tilesStmt = $pdo->query(
    'SELECT
        id,
        position,
        name,
        short_name,
        tile_type,
        league_group,
        league_label,
        country_code,
        badge_color,
        accent_color,
        purchase_price,
        mortgage_value,
        upgrade_cost,
        rent_base,
        rent_tier_1,
        rent_tier_2,
        rent_tier_3,
        rent_tier_4,
        rent_tier_5,
        flavor_text
     FROM board_tiles
     ORDER BY position ASC'
);

$tiles = array_map(static function (array $row): array {
    return [
        'id' => (int) $row['id'],
        'position' => (int) $row['position'],
        'name' => $row['name'],
        'short_name' => $row['short_name'],
        'tile_type' => $row['tile_type'],
        'league_group' => $row['league_group'],
        'league_label' => $row['league_label'],
        'country_code' => $row['country_code'],
        'badge_color' => $row['badge_color'],
        'accent_color' => $row['accent_color'],
        'purchase_price' => (int) $row['purchase_price'],
        'mortgage_value' => (int) $row['mortgage_value'],
        'upgrade_cost' => (int) $row['upgrade_cost'],
        'rent_base' => (int) $row['rent_base'],
        'rent_tiers' => [
            (int) $row['rent_base'],
            (int) $row['rent_tier_1'],
            (int) $row['rent_tier_2'],
            (int) $row['rent_tier_3'],
            (int) $row['rent_tier_4'],
            (int) $row['rent_tier_5'],
        ],
        'flavor_text' => $row['flavor_text'],
    ];
}, $tilesStmt->fetchAll());

$cardsStmt = $pdo->query(
    'SELECT
        id,
        deck,
        title,
        description,
        action_type,
        action_value,
        target_position
     FROM event_cards
     ORDER BY id ASC'
);

$cards = array_map(static function (array $row): array {
    return [
        'id' => (int) $row['id'],
        'deck' => $row['deck'],
        'title' => $row['title'],
        'description' => $row['description'],
        'action_type' => $row['action_type'],
        'action_value' => (int) $row['action_value'],
        'target_position' => $row['target_position'] !== null ? (int) $row['target_position'] : null,
    ];
}, $cardsStmt->fetchAll());

sendJson([
    'ok' => true,
    'source' => 'mysql',
    'tiles' => $tiles,
    'cards' => $cards,
]);
