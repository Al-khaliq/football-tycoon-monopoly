-- ============================================================================
-- Football Tycoon Monopoly - Complete MySQL Schema & Seed Data
-- Compatible with MySQL 8.0+ / MariaDB 10.4+ (UTF8MB4)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `football_monopoly`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `football_monopoly`;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `hall_of_fame`;
DROP TABLE IF EXISTS `matches`;
DROP TABLE IF EXISTS `event_cards`;
DROP TABLE IF EXISTS `board_tiles`;

SET FOREIGN_KEY_CHECKS = 1;

-- ----------------------------------------------------------------------------
-- Table: board_tiles (40 tiles around the 11x11 Monopoly pitch)
-- ----------------------------------------------------------------------------
CREATE TABLE `board_tiles` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `position` TINYINT UNSIGNED NOT NULL,
  `name` VARCHAR(80) NOT NULL,
  `short_name` VARCHAR(28) NOT NULL,
  `tile_type` ENUM(
    'start',
    'club',
    'transport',
    'stadium_utility',
    'chance',
    'community',
    'tax',
    'jail',
    'free_parking',
    'go_to_jail'
  ) NOT NULL,
  `league_group` VARCHAR(40) DEFAULT NULL,
  `league_label` VARCHAR(50) DEFAULT NULL,
  `country_code` VARCHAR(8) DEFAULT NULL,
  `badge_color` VARCHAR(16) NOT NULL DEFAULT '#1E293B',
  `accent_color` VARCHAR(16) NOT NULL DEFAULT '#F8FAFC',
  `purchase_price` INT UNSIGNED NOT NULL DEFAULT 0,
  `mortgage_value` INT UNSIGNED NOT NULL DEFAULT 0,
  `upgrade_cost` INT UNSIGNED NOT NULL DEFAULT 0,
  `rent_base` INT UNSIGNED NOT NULL DEFAULT 0,
  `rent_tier_1` INT UNSIGNED NOT NULL DEFAULT 0,
  `rent_tier_2` INT UNSIGNED NOT NULL DEFAULT 0,
  `rent_tier_3` INT UNSIGNED NOT NULL DEFAULT 0,
  `rent_tier_4` INT UNSIGNED NOT NULL DEFAULT 0,
  `rent_tier_5` INT UNSIGNED NOT NULL DEFAULT 0,
  `flavor_text` VARCHAR(255) NOT NULL DEFAULT '',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_tile_position` (`position`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table: event_cards (20 cards: 10 VAR & FIFA Bulletin, 10 Dressing Room)
-- ----------------------------------------------------------------------------
CREATE TABLE `event_cards` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `deck` ENUM('chance', 'community') NOT NULL,
  `title` VARCHAR(90) NOT NULL,
  `description` VARCHAR(255) NOT NULL,
  `action_type` ENUM(
    'collect',
    'pay',
    'move_to',
    'move_rel',
    'go_to_jail',
    'get_out_of_jail',
    'collect_from_all',
    'pay_all',
    'pay_per_upgrade',
    'penalty_shootout'
  ) NOT NULL,
  `action_value` INT NOT NULL DEFAULT 0,
  `target_position` TINYINT UNSIGNED DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_event_deck` (`deck`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table: matches (Persistent match state stored with JSON columns)
-- ----------------------------------------------------------------------------
CREATE TABLE `matches` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `match_code` VARCHAR(16) NOT NULL,
  `match_name` VARCHAR(100) NOT NULL DEFAULT 'European Super League Match',
  `status` ENUM('active', 'finished') NOT NULL DEFAULT 'active',
  `current_turn` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `turn_number` INT UNSIGNED NOT NULL DEFAULT 1,
  `players_json` JSON NOT NULL,
  `board_state_json` JSON NOT NULL,
  `game_log_json` JSON NOT NULL,
  `settings_json` JSON NOT NULL,
  `winner_name` VARCHAR(80) DEFAULT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_match_code` (`match_code`),
  KEY `idx_match_status_updated` (`status`, `updated_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table: hall_of_fame (Top managers leaderboard)
-- ----------------------------------------------------------------------------
CREATE TABLE `hall_of_fame` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `manager_name` VARCHAR(60) NOT NULL,
  `club_badge` VARCHAR(32) NOT NULL DEFAULT 'trophy',
  `team_color` VARCHAR(16) NOT NULL DEFAULT '#10B981',
  `difficulty_mode` VARCHAR(32) NOT NULL DEFAULT 'Normal',
  `total_wealth` INT UNSIGNED NOT NULL,
  `clubs_owned` TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `turns_played` INT UNSIGNED NOT NULL DEFAULT 1,
  `win_reason` VARCHAR(80) NOT NULL DEFAULT 'Last Tycoon Standing',
  `match_code` VARCHAR(16) DEFAULT NULL,
  `achieved_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_hof_wealth` (`total_wealth` DESC, `achieved_at` DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================================================
-- SEED DATA: 40 BOARD TILES (Positions 0 to 39)
-- Currency unit: Football Millions (€M)
-- ============================================================================
INSERT INTO `board_tiles` (
  `position`, `name`, `short_name`, `tile_type`, `league_group`, `league_label`,
  `country_code`, `badge_color`, `accent_color`, `purchase_price`, `mortgage_value`,
  `upgrade_cost`, `rent_base`, `rent_tier_1`, `rent_tier_2`, `rent_tier_3`,
  `rent_tier_4`, `rent_tier_5`, `flavor_text`
) VALUES
(0,  'KICK-OFF (GO)', 'KICK-OFF', 'start', NULL, 'Matchday Start',
 'UEFA', '#10B981', '#ECFDF5', 0, 0, 0, 0, 0, 0, 0, 0, 0,
 'Collect €200M TV & Matchday Gate Revenue every time you pass or land here.'),

(1,  'Wrexham AFC', 'Wrexham', 'club', 'challenger', 'Challenger Tier',
 'WAL', '#78350F', '#DC2626', 60, 30, 50, 2, 10, 30, 90, 160, 250,
 'Historic Welsh club fueled by documentary fame and fierce Racecourse support.'),

(2,  'Dressing Room Briefing', 'Dressing Room', 'community', NULL, 'Club Operations',
 'BOX', '#0EA5E9', '#E0F2FE', 0, 0, 0, 0, 0, 0, 0, 0, 0,
 'Draw a Dressing Room & Sponsors card for squad morale or commercial windfalls.'),

(3,  'Como 1907', 'Como 1907', 'club', 'challenger', 'Challenger Tier',
 'ITA', '#78350F', '#2563EB', 60, 30, 50, 4, 20, 60, 180, 320, 450,
 'Lakeside Italian fairytale rising rapidly into top-flight European football.'),

(4,  'Financial Fair Play Tax', 'FFP Tax', 'tax', NULL, 'UEFA Compliance',
 'FFP', '#DC2626', '#FEF2F2', 0, 0, 0, 200, 0, 0, 0, 0, 0,
 'Pay €200M Financial Fair Play compliance levy into the League Jackpot Pot.'),

(5,  'Wembley Express Terminal', 'Wembley Rail', 'transport', 'hub', 'Matchday Transit',
 'ENG', '#334155', '#F8FAFC', 200, 100, 0, 25, 50, 100, 200, 0, 0,
 'Own more Matchday Hubs to multiply charter & supporter transit fees.'),

(6,  'Sporting CP', 'Sporting CP', 'club', 'iberian_dutch', 'Atlantic Talents',
 'POR', '#0284C7', '#16A34A', 100, 50, 50, 6, 30, 90, 270, 400, 550,
 'Lisbon academy powerhouse renowned for producing Ballon d\'Or legends.'),

(7,  'VAR & FIFA Bulletin', 'VAR Review', 'chance', NULL, 'Match Officials',
 'VAR', '#F59E0B', '#FFFBEB', 0, 0, 0, 0, 0, 0, 0, 0, 0,
 'Draw a VAR & FIFA Bulletin card — rulings, fines, or surprise away fixtures.'),

(8,  'SL Benfica', 'Benfica', 'club', 'iberian_dutch', 'Atlantic Talents',
 'POR', '#0284C7', '#EF4444', 100, 50, 50, 6, 30, 90, 270, 400, 550,
 'Eagles of Estádio da Luz with an unmatched scouting network across continents.'),

(9,  'AFC Ajax', 'Ajax', 'club', 'iberian_dutch', 'Atlantic Talents',
 'NED', '#0284C7', '#DC2626', 120, 60, 50, 8, 40, 100, 300, 450, 600,
 'Total Football pioneers built on world-famous De Toekomst youth mastery.'),

(10, 'RED CARD BAN (Visiting)', 'Red Card Box', 'jail', NULL, 'Disciplinary',
 'BAN', '#B91C1C', '#FEE2E2', 0, 0, 0, 0, 0, 0, 0, 0, 0,
 'Just visiting the touchline — unless serving a 3-turn Red Card suspension.'),

(11, 'AS Roma', 'AS Roma', 'club', 'serie_a', 'Serie A Giants',
 'ITA', '#DB2777', '#F59E0B', 140, 70, 100, 10, 50, 150, 450, 625, 750,
 'Giallorossi passion echoing beneath the floodlights of the Stadio Olimpico.'),

(12, 'Global Sports TV Rights', 'TV Broadcast', 'stadium_utility', 'media', 'Commercial Rights',
 'TV', '#06B6D4', '#ECFEFF', 150, 75, 0, 4, 10, 0, 0, 0, 0,
 'Collect 4x dice roll (or 10x if you control both Commercial Rights assets).'),

(13, 'AC Milan', 'AC Milan', 'club', 'serie_a', 'Serie A Giants',
 'ITA', '#DB2777', '#DC2626', 140, 70, 100, 10, 50, 150, 450, 625, 750,
 'Seven-time European champions draped in iconic Rossoneri heritage.'),

(14, 'Inter Milan', 'Inter Milan', 'club', 'serie_a', 'Serie A Giants',
 'ITA', '#DB2777', '#1D4ED8', 160, 80, 100, 12, 60, 180, 500, 700, 900,
 'Nerazzurri tactical machine dominating San Siro nights with ruthless flair.'),

(15, 'Allianz Charter Hub', 'Allianz Hub', 'transport', 'hub', 'Matchday Transit',
 'GER', '#334155', '#F8FAFC', 200, 100, 0, 25, 50, 100, 200, 0, 0,
 'High-capacity European matchday fleet connecting club directors & ultras.'),

(16, 'Bayer Leverkusen', 'Leverkusen', 'club', 'bundesliga', 'Bundesliga Elite',
 'GER', '#EA580C', '#DC2626', 180, 90, 100, 14, 70, 200, 550, 750, 950,
 'Invincible pressing juggernaut turning BayArena into a fortress.'),

(17, 'Dressing Room Briefing', 'Dressing Room', 'community', NULL, 'Club Operations',
 'BOX', '#0EA5E9', '#E0F2FE', 0, 0, 0, 0, 0, 0, 0, 0, 0,
 'Draw a Dressing Room & Sponsors card for squad morale or commercial windfalls.'),

(18, 'Borussia Dortmund', 'Dortmund', 'club', 'bundesliga', 'Bundesliga Elite',
 'GER', '#EA580C', '#FACC15', 180, 90, 100, 14, 70, 200, 550, 750, 950,
 'Home of the thunderous Yellow Wall — 81,000 fans roaring every matchday.'),

(19, 'Bayern Munich', 'Bayern Munich', 'club', 'bundesliga', 'Bundesliga Elite',
 'GER', '#EA580C', '#B91C1C', 200, 100, 100, 16, 80, 220, 600, 800, 1000,
 'Rekordmeister juggernaut backed by fortress finances and European pedigree.'),

(20, 'PRE-SEASON TOUR', 'Pre-Season', 'free_parking', NULL, 'Summer Tour & Pot',
 'TOUR', '#16A34A', '#DCFCE7', 0, 0, 0, 0, 0, 0, 0, 0, 0,
 'Rest your squad, collect the League Jackpot Pot, and test your nerve in a Penalty Shootout!'),

(21, 'Olympique Marseille', 'Marseille', 'club', 'ligue_1', 'French Heavyweights',
 'FRA', '#DC2626', '#38BDF8', 220, 110, 150, 18, 90, 250, 700, 875, 1050,
 'Electric Mediterranean atmosphere inside the roaring Stade Vélodrome.'),

(22, 'VAR & FIFA Bulletin', 'VAR Review', 'chance', NULL, 'Match Officials',
 'VAR', '#F59E0B', '#FFFBEB', 0, 0, 0, 0, 0, 0, 0, 0, 0,
 'Draw a VAR & FIFA Bulletin card — rulings, fines, or surprise away fixtures.'),

(23, 'AS Monaco', 'AS Monaco', 'club', 'ligue_1', 'French Heavyweights',
 'MON', '#DC2626', '#EF4444', 220, 110, 150, 18, 90, 250, 700, 875, 1050,
 'Principality talent factory turning wonderkids into €100M superstars.'),

(24, 'Paris Saint-Germain', 'PSG', 'club', 'ligue_1', 'French Heavyweights',
 'FRA', '#DC2626', '#1E3A8A', 240, 120, 150, 20, 100, 300, 750, 925, 1100,
 'Parc des Princes spectacle blending global superstardom and Parisian luxury.'),

(25, 'Bernabéu High-Speed Rail', 'Bernabéu Rail', 'transport', 'hub', 'Matchday Transit',
 'ESP', '#334155', '#F8FAFC', 200, 100, 0, 25, 50, 100, 200, 0, 0,
 'VIP high-speed rail linking championship cities on European midweek nights.'),

(26, 'Chelsea FC', 'Chelsea', 'club', 'premier_league', 'Premier League',
 'ENG', '#EAB308', '#1D4ED8', 260, 130, 150, 22, 110, 330, 800, 975, 1150,
 'Stamford Bridge tacticians backed by relentless squad investment.'),

(27, 'Arsenal FC', 'Arsenal', 'club', 'premier_league', 'Premier League',
 'ENG', '#EAB308', '#DC2626', 260, 130, 150, 22, 110, 330, 800, 975, 1150,
 'North London entertainers playing crisp possession football at the Emirates.'),

(28, 'Kit & Merch Mega-Deal', 'Merch Rights', 'stadium_utility', 'media', 'Commercial Rights',
 'KIT', '#06B6D4', '#ECFEFF', 150, 75, 0, 4, 10, 0, 0, 0, 0,
 'Collect 4x dice roll (or 10x if you control both Commercial Rights assets).'),

(29, 'Liverpool FC', 'Liverpool', 'club', 'premier_league', 'Premier League',
 'ENG', '#EAB308', '#B91C1C', 280, 140, 150, 24, 120, 360, 850, 1025, 1200,
 'Anfield aura and heavy-metal counter-pressing that rattles every visitor.'),

(30, 'VAR RED CARD!', 'Sent Off!', 'go_to_jail', NULL, 'Match Official',
 'RED', '#991B1B', '#FEE2E2', 0, 0, 0, 0, 0, 0, 0, 0, 0,
 'Immediate touchline suspension! Proceed directly to the Red Card Box without collecting €200M.'),

(31, 'Manchester City', 'Man City', 'club', 'super_elite', 'Continental Superpowers',
 'ENG', '#16A34A', '#38BDF8', 300, 150, 200, 26, 130, 390, 900, 1100, 1275,
 'Precision-engineered treble machine dominating possession in every competition.'),

(32, 'Atlético Madrid', 'Atlético', 'club', 'super_elite', 'Continental Superpowers',
 'ESP', '#16A34A', '#DC2626', 300, 150, 200, 26, 130, 390, 900, 1100, 1275,
 'Iron-willed Metropolitano warriors breaking opponents with relentless grit.'),

(33, 'Dressing Room Briefing', 'Dressing Room', 'community', NULL, 'Club Operations',
 'BOX', '#0EA5E9', '#E0F2FE', 0, 0, 0, 0, 0, 0, 0, 0, 0,
 'Draw a Dressing Room & Sponsors card for squad morale or commercial windfalls.'),

(34, 'FC Barcelona', 'Barcelona', 'club', 'super_elite', 'Continental Superpowers',
 'ESP', '#16A34A', '#1D4ED8', 320, 160, 200, 28, 150, 450, 1000, 1200, 1400,
 'Camp Nou heritage powered by La Masia prodigies and tiki-taka artistry.'),

(35, 'San Siro Private Jetport', 'San Siro Jet', 'transport', 'hub', 'Matchday Transit',
 'ITA', '#334155', '#F8FAFC', 200, 100, 0, 25, 50, 100, 200, 0, 0,
 'Executive aviation terminal reserved for Champions League knockout nights.'),

(36, 'VAR & FIFA Bulletin', 'VAR Review', 'chance', NULL, 'Match Officials',
 'VAR', '#F59E0B', '#FFFBEB', 0, 0, 0, 0, 0, 0, 0, 0, 0,
 'Draw a VAR & FIFA Bulletin card — rulings, fines, or surprise away fixtures.'),

(37, 'Juventus FC', 'Juventus', 'club', 'galacticos', 'Crown Jewels',
 'ITA', '#1E3A8A', '#0F172A', 350, 175, 200, 35, 175, 500, 1100, 1300, 1500,
 'Turin\'s Old Lady — Italian aristocracy forged in decades of Scudetto glory.'),

(38, 'Luxury Transfer Levy', 'Transfer Levy', 'tax', NULL, 'Transfer Bureau',
 'TAX', '#DC2626', '#FEF2F2', 0, 0, 0, 100, 0, 0, 0, 0, 0,
 'Pay €100M super-agent luxury levy into the League Jackpot Pot.'),

(39, 'Real Madrid CF', 'Real Madrid', 'club', 'galacticos', 'Crown Jewels',
 'ESP', '#1E3A8A', '#F59E0B', 400, 200, 200, 50, 200, 600, 1400, 1700, 2000,
 'Kings of Europe at the Santiago Bernabéu — football\'s ultimate crown jewel.');

-- ============================================================================
-- SEED DATA: 20 EVENT CARDS (10 Chance / VAR, 10 Community / Dressing Room)
-- ============================================================================
INSERT INTO `event_cards` (`deck`, `title`, `description`, `action_type`, `action_value`, `target_position`) VALUES
-- 10 VAR & FIFA Bulletin ('chance')
('chance', 'UEFA Champions Bonus', 'Your club qualifies for the knockout bracket! Collect €150M in UEFA prize money.', 'collect', 150, NULL),
('chance', 'Advance to Kick-Off', 'International break ends early. Sprint back to KICK-OFF (GO) and collect €200M!', 'move_to', 200, 0),
('chance', 'Bernabéu Showcase Fixture', 'Invited to a gala match at Real Madrid CF. Advance directly to tile 39!', 'move_to', 0, 39),
('chance', 'Anfield Cup Clash', 'Fixture congestion sends your squad straight to Liverpool FC (collect €200M if you pass Kick-Off).', 'move_to', 0, 29),
('chance', 'VAR Retroactive Red Card!', 'Studio replay spots an off-the-ball foul. Go straight to the Red Card Box without collecting €200M.', 'go_to_jail', 0, 10),
('chance', 'FIFA Arbitration Appeal', 'Keep this card! Use it to cancel a Red Card Suspension free of charge.', 'get_out_of_jail', 1, NULL),
('chance', 'Pitch Maintenance Audit', 'UEFA mandates turf & floodlight upgrades: pay €25M per standard upgrade and €100M per Mega Stadium.', 'pay_per_upgrade', 25, NULL),
('chance', 'Counter-Attack Surge', 'Lightning wing play pushes your squad forward 3 tiles!', 'move_rel', 3, NULL),
('chance', 'Offside Trap Backfire', 'Caught high up the pitch! Drop back 3 tiles immediately.', 'move_rel', -3, NULL),
('chance', 'Champions Penalty Shootout!', 'Step up to the spot! Win the Penalty Shootout mini-game for up to €200M.', 'penalty_shootout', 180, NULL),

-- 10 Dressing Room & Sponsors ('community')
('community', 'Global Shirt Sponsor Deal', 'A record-breaking front-of-shirt sponsor signs on! Collect €200M.', 'collect', 200, NULL),
('community', 'Academy Wonderkid Sold', 'Your U-19 prodigy moves abroad for a massive fee. Collect €100M.', 'collect', 100, NULL),
('community', 'Sold-Out Derby Gate Receipts', 'Every rival club pays €50M toward your blockbuster matchday hospitality.', 'collect_from_all', 50, NULL),
('community', 'Emergency Physio & Rehab', 'Hamstring crisis hits the starting XI. Pay €50M to the League Jackpot Pot.', 'pay', 50, NULL),
('community', 'Agent Commission Dispute', 'Super-agent fees spike unexpectedly! Pay €100M to the League Jackpot Pot.', 'pay', 100, NULL),
('community', 'Stadium Naming Rights', 'A global tech giant rebrands your arena! Collect €150M.', 'collect', 150, NULL),
('community', 'FIFA Arbitration Appeal', 'Keep this card! Use it to clear any Red Card Suspension without paying €50M.', 'get_out_of_jail', 1, NULL),
('community', 'Squad Bonus Payout', 'Winning streak triggers dressing-room bonuses: pay €25M to every other manager.', 'pay_all', 25, NULL),
('community', 'Club Infrastructure Levy', 'Council upgrades surrounding tram lines: pay €40M per standard upgrade and €115M per Mega Stadium.', 'pay_per_upgrade', 40, NULL),
('community', 'Pre-Season Cup Shootout', 'Fan festival exhibition! Step up for a live Penalty Shootout for €150M.', 'penalty_shootout', 150, NULL);

-- Sample Hall of Fame starter entry so leaderboard looks great immediately
INSERT INTO `hall_of_fame` (
  `manager_name`, `club_badge`, `team_color`, `difficulty_mode`,
  `total_wealth`, `clubs_owned`, `turns_played`, `win_reason`, `match_code`
) VALUES
('Sir Alex AI', 'trophy', '#F59E0B', 'Agak Jago', 3450, 11, 48, 'Continental Monopoly', 'DEMO0001'),
('Pep Tactician', 'board', '#06B6D4', 'Normal', 2780, 9, 41, 'Last Tycoon Standing', 'DEMO0002');
