-- =========================
-- DROP EXISTING TABLES (in reverse dependency order)
-- =========================
DROP DATABASE IF EXISTS LimbusTest;
CREATE DATABASE IF NOT EXISTS LimbusTest
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_0900_ai_ci;
USE LimbusTest;

-- Drop tables if they exist (in reverse dependency order)
DROP TABLE IF EXISTS `coins`;
DROP TABLE IF EXISTS `skill`;
DROP TABLE IF EXISTS `status`;
DROP TABLE IF EXISTS `special`;
DROP TABLE IF EXISTS `passive`;
DROP TABLE IF EXISTS `identity`;
DROP TABLE IF EXISTS `id_type`;
DROP TABLE IF EXISTS `sinners`;
DROP TABLE IF EXISTS `egoskill`;

-- =========================
-- Sinner (for categorization)
-- =========================
CREATE TABLE `sinners` (
  `sinner_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `sinner_name` VARCHAR(100) NOT NULL,
  PRIMARY KEY (`sinner_id`)
) ENGINE=InnoDB COMMENT='Sinner table for categorization';

-- =========================
-- ID_Type (Identity typings)
-- =========================
CREATE TABLE `id_type` (
  `type_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `type_name` VARCHAR(50) NOT NULL,
  PRIMARY KEY (`type_id`)
) ENGINE=InnoDB COMMENT='Holds Identity typings';

-- =========================
-- Identity (main)
-- =========================
CREATE TABLE `identity` (
  `identity_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `pfp` VARCHAR(255) DEFAULT NULL,
  `img1` VARCHAR(255) DEFAULT NULL,
  `img2` VARCHAR(255) DEFAULT NULL,
  `sinner_id` INT UNSIGNED NOT NULL,
  `type_id` INT UNSIGNED NOT NULL,
  `rarity` TINYINT UNSIGNED NOT NULL,
  `identity_name` VARCHAR(120) NOT NULL,
  `blunt` DECIMAL(3,1) NOT NULL,
  `slash` DECIMAL(3,1) NOT NULL,
  `pierce` DECIMAL(3,1) NOT NULL,
  `speed_min` SMALLINT UNSIGNED NOT NULL,
  `speed_max` SMALLINT UNSIGNED NOT NULL,
  `health_base` INT UNSIGNED DEFAULT 0,
  `defense` INT UNSIGNED DEFAULT 0,
  `identity_image_url` VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (`identity_id`),
  KEY `ix_identity_sinner` (`sinner_id`),
  KEY `ix_identity_type` (`type_id`),
  CONSTRAINT `fk_identity_sinner`
    FOREIGN KEY (`sinner_id`) REFERENCES `sinners` (`sinner_id`)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_identity_type`
    FOREIGN KEY (`type_id`) REFERENCES `id_type` (`type_id`)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `ck_identity_speed_range` CHECK (`speed_max` >= `speed_min`),
  CONSTRAINT `ck_identity_rarity_range` CHECK (`rarity` BETWEEN 1 AND 3)
) ENGINE=InnoDB COMMENT='Identity main table with stats and images';

-- =========================
-- Skill (min 3 skills per Identity)
-- =========================
CREATE TABLE `skill` (
  `skill_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `identity_id` INT UNSIGNED NOT NULL,
  `image` VARCHAR(255) DEFAULT NULL,
  `skill_name` VARCHAR(120) NOT NULL,
  `skill_num` INT UNSIGNED NOT NULL,
  `skill_sub` INT NOT NULL,
  `skill_type` VARCHAR(20) NOT NULL,
  `skill_affinity` VARCHAR(20) NOT NULL,
  `atk_weight` INT NOT NULL DEFAULT 1,
  `min_dam` DECIMAL(4,1) NOT NULL,
  `max_dam` DECIMAL(6,1) NOT NULL,
  `power` INT NOT NULL,
  `max_power` INT NOT NULL,
  PRIMARY KEY (`skill_id`),
  KEY `ix_skill_identity` (`identity_id`),
  KEY `ix_skill_num` (`skill_num`),
  CONSTRAINT `fk_skill_identity`
    FOREIGN KEY (`identity_id`) REFERENCES `identity` (`identity_id`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `ck_skill_damage_range` CHECK (`max_dam` >= `min_dam`),
  CONSTRAINT `ck_skill_power_range` CHECK (`max_power` >= `power`)
) ENGINE=InnoDB COMMENT='Stores the skills for each Identity';

-- =========================
-- Coins (coin descriptions per skill)
-- =========================
CREATE TABLE `coins` (
  `coin_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `skill_id` INT UNSIGNED NOT NULL,
  `coin_num` INT NOT NULL,
  `coin_description` VARCHAR(1000) NOT NULL,
  PRIMARY KEY (`coin_id`),
  KEY `ix_coins_skill` (`skill_id`),
  CONSTRAINT `fk_coins_skill`
    FOREIGN KEY (`skill_id`) REFERENCES `skill` (`skill_id`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='Stores coin descriptions for skills';

-- =========================
-- Status (status infliction per rotation)
-- =========================
CREATE TABLE `status` (
  `status_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `identity_id` INT UNSIGNED NOT NULL,
  `status_name` VARCHAR(60) NOT NULL,
  `infliction` INT NOT NULL,
  `count` INT NOT NULL,
  PRIMARY KEY (`status_id`)
) ENGINE=InnoDB COMMENT='For status infliction (per rotation)';

ALTER TABLE `status`
  ADD KEY `ix_status_identity` (`identity_id`),
  ADD CONSTRAINT `fk_status_identity`
    FOREIGN KEY (`identity_id`) REFERENCES `identity` (`identity_id`)
    ON UPDATE CASCADE ON DELETE CASCADE;


-- =========================
-- Special (unique statuses)
-- =========================
CREATE TABLE `special` (
  `special_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `identity_id` INT UNSIGNED NOT NULL,
  `special_name` VARCHAR(120) NOT NULL,
  PRIMARY KEY (`special_id`)
) ENGINE=InnoDB COMMENT='Unique/one-off statuses';

ALTER TABLE `special`
  ADD KEY `ix_special_identity` (`identity_id`),
  ADD CONSTRAINT `fk_special_identity`
    FOREIGN KEY (`identity_id`) REFERENCES `identity` (`identity_id`)
    ON UPDATE CASCADE ON DELETE CASCADE;


-- =========================
-- Passive (passives store)
-- =========================
CREATE TABLE `passive` (
  `passive_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `identity_id` INT UNSIGNED NOT NULL,
  `pass_name` VARCHAR(120) NOT NULL,
  `pass_type` VARCHAR(20) NOT NULL,
  `cost` INT NOT NULL,
  `pass_description` VARCHAR(2000) NOT NULL,
  PRIMARY KEY (`passive_id`)
) ENGINE=InnoDB COMMENT='Stores passives (type noted as true/owned/res in source';

ALTER TABLE `passive`
  ADD KEY `ix_passive_identity` (`identity_id`),
  ADD CONSTRAINT `fk_passive_identity`
    FOREIGN KEY (`identity_id`) REFERENCES `identity` (`identity_id`)
    ON UPDATE CASCADE ON DELETE CASCADE;


-- =========================
-- EGO Skill (EGO abilities)
-- =========================
CREATE TABLE `egoskill` (
  `egoskill_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `sinner_id` INT UNSIGNED NOT NULL,
  `skill_name` VARCHAR(120) NOT NULL,
  `ego_class` VARCHAR(50) DEFAULT NULL,
  `skill_type` VARCHAR(20) DEFAULT NULL,
  `skill_affinity` VARCHAR(20) DEFAULT NULL,
  `sp_cost` INT DEFAULT 0,
  `base_power` INT DEFAULT 0,
  `coin_power` INT DEFAULT 0,
  `coins` INT DEFAULT 0,
  `atkwgt` INT DEFAULT 1,
  `skill_description` TEXT DEFAULT NULL,
  `skill_image_url` VARCHAR(255) DEFAULT NULL,
  `ego_corrosion` TEXT DEFAULT NULL,
  `negative` BOOLEAN DEFAULT FALSE,
  PRIMARY KEY (`egoskill_id`),
  KEY `ix_egoskill_sinner` (`sinner_id`),
  CONSTRAINT `fk_egoskill_sinner`
    FOREIGN KEY (`sinner_id`) REFERENCES `sinners` (`sinner_id`)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB COMMENT='Stores EGO skills';


START TRANSACTION;

-- 1) Sinner (use existing if it exists, otherwise create new)
INSERT IGNORE INTO `sinners` (`sinner_name`)
VALUES ('Yi Sang');
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Yi Sang' LIMIT 1);

-- 2) ID_Type
INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('LCB'), ('Sinking');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'LCB' LIMIT 1);

-- 3) Identity (uses @sinner_id, @type_id)
INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 1,
  'LCB Sinner',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Yi_Sang_Full.png?a14a64=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Yi_Sang_Full.png?a14a64=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Yi_Sang_Full.png?a14a64=&format=original',
  1,          -- e.g. 1.0
  2,          -- e.g. 0.5
  0.5,         -- e.g. 1.5
  4,      -- e.g. 3
  8       -- e.g. 7
);
SET @identity_id = LAST_INSERT_ID();

-- 4) Skill(s) for this Identity (at least 3 typically)
-- Repeat this block per skill (SkillNum 1..n)
INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,
  'https://limbuscompany.wiki.gg/images/thumb/Deflect_Yi_Sang_Icon.png/74px-Deflect_Yi_Sang_Icon.png?8898ea', 
  'Deflect', 1, 0,
  'Slash', 'Gloom', 1,
  11.3, 14.5, 11, 11
);
SET @skill1_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,
  'https://limbuscompany.wiki.gg/images/thumb/End-stop_Stab_Yi_Sang_Icon.png/74px-End-stop_Stab_Yi_Sang_Icon.png?922b48'
  ,'End-stop Stab', 2, 0,
  'Pierce', 'Envy', 1,
  20.6, 24.7, 12, 12
);
SET @skill2_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,
  'https://limbuscompany.wiki.gg/images/thumb/Enjamb_Yi_Sang_Icon.png/74px-Enjamb_Yi_Sang_Icon.png?185fd1'
  ,'Enjamb', 3, 0,
  'Slash', 'Sloth', 1,
  30.9, 33.9, 12, 12
);
SET @skill3_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,
  'https://limbuscompany.wiki.gg/images/thumb/LCB_Sinner_Yi_Sang_Guard_Icon.png/74px-LCB_Sinner_Yi_Sang_Guard_Icon.png?f76fb8'
  ,'Guard', 4, 0,
  'Guard', 'Gloom', 1,
  0, 0, 10, 10
);
-- 5) Coins for each Skill (repeat per coin/skill)
INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill1_id, 1, '[On Hit] Inflict 2 Sinking');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill2_id, 2, 'COIN_DESC_FOR_SKILL2_COIN1');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill3_id, 1, '[On Hit] Inflict 2 sinkingSinking'),
(@skill3_id, 2, '[On Hit] Inflict 1 sinkingSinking'),
(@skill3_id, 3, '[On Hit] If target’s SP is below 0, inflict 1 fragileFragile next turn.');

-- 6) Status (standalone; create once per unique name)
INSERT IGNORE INTO `status` (`identity_id`,`status_name`, `infliction`, `count`)
VALUES (@identity_id,'Sinking', 13, -8);

-- 8) Passive (standalone; link later if you add a junction)
INSERT INTO `passive` (`identity_id`,`pass_name`, `pass_type`, `cost`, `pass_description`)
VALUES (@identity_id,'Information Relay', 'Gloomres', 4, 'Apply 1 Damage up to 2 allies placed after this unit on the Dashboard.'),
(@identity_id,'Information Neutralization', 'Gloomowned', 4, 'At the end of the turn, Heal 10 SP for 1 ally with the least SP if they lost SP.');

COMMIT;

START TRANSACTION;

-- 1) Sinner (use existing if it exists, otherwise create new)
INSERT IGNORE INTO `sinners` (`sinner_name`)
VALUES ('Faust');
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Faust' LIMIT 1);

-- 2) ID_Type
INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('LCB');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'LCB' LIMIT 1);

-- 3) Identity (uses @sinner_id, @type_id)
INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 1,
  'LCB Sinner',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Faust_Full.png?d965fe=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Faust_Full.png?d965fe=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Faust_Full.png?d965fe=&format=original',
  1,          -- e.g. 1.0
  2,          -- e.g. 0.5
  0.5,         -- e.g. 1.5
  2,      -- e.g. 3
  4       -- e.g. 7
);
SET @identity_id = LAST_INSERT_ID();

-- 4) Skill(s) for this Identity (at least 3 typically)
-- Repeat this block per skill (SkillNum 1..n)
INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,
  'https://limbuscompany.wiki.gg/images/thumb/Downward_Slash_Faust_Icon.png/74px-Downward_Slash_Faust_Icon.png?924962'
  ,'Downward Slash', 1, 0,
  'Blunt', 'Gloom', 1,
  10.6, 12, 11, 11
);
SET @skill1_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,
  'https://limbuscompany.wiki.gg/images/thumb/Upward_Slash_Faust_Icon.png/74px-Upward_Slash_Faust_Icon.png?6de95e'
  ,'Upward Slash', 2, 0,
  'Blunt', 'sloth', 1,
  21.6, 23.7, 13, 13
);
SET @skill2_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,
  'https://limbuscompany.wiki.gg/images/thumb/Drilling_Stab_Faust_Icon.png/74px-Drilling_Stab_Faust_Icon.png?b67ef6'
  ,'Drilling Stab', 3, 0,
  'Pierce', 'Gluttony', 1,
  19.8, 21.8, 11, 11
);
SET @skill3_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,
  'https://limbuscompany.wiki.gg/images/thumb/LCB_Sinner_Faust_Evade_Icon.png/74px-LCB_Sinner_Faust_Evade_Icon.png?5944c5'
  ,'Evade', 4, 0,
  'Dodge', 'Gloom', 1,
  0, 0, 12, 12
);
-- 5) Coins for each Skill (repeat per coin/skill)
INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill1_id, 1, '[On Hit] Inflict 1 Paralyze');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill2_id, 2, '[On Hit] Inflict 3 Offense Level Down next turn');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill3_id, 1, '[Heads Hit] Inflict 1 Attack Power Down next turn'),
(@skill3_id, 2, '[On Hit] Inflict 1 Attack Power Down next turn');


-- 8) Passive (standalone; link later if you add a junction)
INSERT INTO `passive` (`identity_id`,`pass_name`, `pass_type`, `cost`, `pass_description`)
VALUES (@identity_id,'Analytical Eye', 'Prideres', 2, 'Deal +10% damage to units with negative status effects.'),
(@identity_id,'Keen Observation', 'Prideowned', 3, '1 ally with the highest Max HP inflicts 2 Offense Level Down with attacks at a 25% chance.');

COMMIT;

START TRANSACTION;

-- 1) Sinner (use existing if it exists, otherwise create new)
INSERT IGNORE INTO `sinners` (`sinner_name`)
VALUES ('Don Quixote');
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Don Quixote' LIMIT 1);

-- 2) ID_Type
INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('LCB'), ('Bleed');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'LCB' LIMIT 1);

-- 3) Identity (uses @sinner_id, @type_id)
INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 1,
  'LCB Sinner',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Don_Quixote_Full.png?c2eb94=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Don_Quixote_Full.png?c2eb94=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Don_Quixote_Full.png?c2eb94=&format=original',
  ,2,          -- e.g. 1.0
  1,          -- e.g. 0.5
  0.5,         -- e.g. 1.5
  3,      -- e.g. 3
  6       -- e.g. 7
);
SET @identity_id = LAST_INSERT_ID();

-- 4) Skill(s) for this Identity (at least 3 typically)
-- Repeat this block per skill (SkillNum 1..n)
INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,
  'https://limbuscompany.wiki.gg/images/thumb/Joust_Don_Quixote_Icon.png/74px-Joust_Don_Quixote_Icon.png?274718'
  ,'Joust', 1, 0,
  'Pierce', 'Lust', 1,
  12.1, 13.4, 11, 11
);
SET @skill1_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,
  'https://limbuscompany.wiki.gg/images/thumb/Galloping_Tilt_Don_Quixote_Icon.png/74px-Galloping_Tilt_Don_Quixote_Icon.png?54cebd'
  ,'Galloping Tilt', 2, 0,
  'Pierce', 'Envy', 1,
  19.7, 23.9, 16, 16
);
SET @skill2_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id, 'https://limbuscompany.wiki.gg/images/thumb/For_Justice%21_Don_Quixote_Icon.png/74px-For_Justice%21_Don_Quixote_Icon.png?7b737a','For Justice!', 3, 0,
  'Pierce', 'Gluttony', 1,
  35.8, 60.7, 12, 18
);
SET @skill3_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/Lust1BG.png/112px-Lust1BG.png?dd0f60', 'Evade', 4, 0,
  'Dodge', 'Lust', 1,
  0, 0, 12, 12
);
-- 5) Coins for each Skill (repeat per coin/skill)
INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill1_id, 0, '[Clash Win] Gain 2 Haste next turn');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill2_id, 0, '[Clash Win] Gain 2 Attack Power Up next turn'),
(@skill2_id, 1, '[Heads Hit] Inflict 2 Bleed');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill3_id, 0, 'At 10+ Speed, +2 Coin Power'),
(@skill3_id, 1, '[Heads Hit] Inflict 1 Bleed'),
(@skill3_id, 2, '[Heads Hit] Inflict 1 Bleed'),
(@skill3_id, 3, '[On Hit] Inflict +2 Bleed Count');

-- 6) Status (standalone; create once per unique name)
INSERT IGNORE INTO `status` (`identity_id`,`status_name`, `infliction`, `count`)
VALUES (@identity_id,'Bleed', 6, 2);

-- 8) Passive (standalone; link later if you add a junction)
INSERT INTO `passive` (`identity_id`,`pass_name`, `pass_type`, `cost`, `pass_description`)
VALUES (@identity_id,'Righteous Retribution', 'Lustres', 3, 'Skills deal +10% damage in a won clash.'),
(@identity_id,'Support', 'Lustowned', 5, '1 ally with the most SP deals +10% Pierce damage.');

COMMIT;

-- 1) Sinner (use existing if it exists, otherwise create new)
INSERT IGNORE INTO `sinners` (`sinner_name`)
VALUES ('Ryoshu');
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Ryoshu' LIMIT 1);

-- 2) ID_Type
INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('LCB'), ('Poise');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'LCB' LIMIT 1);

-- 3) Identity (uses @sinner_id, @type_id)
INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 1,
  'LCB Sinner',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Ryōshū_Full.png?563188=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Ryōshū_Full.png?563188=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Ryōshū_Full.png?563188=&format=original',
  2,          -- e.g. 1.0
  0.5,          -- e.g. 0.5
  1,         -- e.g. 1.5
  3,      -- e.g. 3
  6       -- e.g. 7
);
SET @identity_id = LAST_INSERT_ID();

-- 4) Skill(s) for this Identity (at least 3 typically)
-- Repeat this block per skill (SkillNum 1..n)
INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/Paint_Ryoshu_Icon.png/74px-Paint_Ryoshu_Icon.png?3bc108', 'Paint', 1, 0,
  'Slash', 'Gluttony', 1,
  12.2, 17.9, 11, 11
);
SET @skill1_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/Splatter_Ryoshu_Icon.png/74px-Splatter_Ryoshu_Icon.png?714bde', 'Splatter', 2, 0,
  'Slash', 'Lust', 1,
  30.2, 46.5, 14, 14
);
SET @skill2_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/Brushstroke_Ryoshu_Icon.png/74px-Brushstroke_Ryoshu_Icon.png?e1dcf3', 'Brushstroke', 3, 0,
  'Slash', 'Pride', 1,
  44, 57.6, 14, 14
);
SET @skill3_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/LCB_Sinner_Ryoshu_Evade_Icon.png/74px-LCB_Sinner_Ryoshu_Evade_Icon.png?811f70', 'Evade', 4, 0,
  'Dodge', 'Gluttony', 1,
  0, 0, 12, 12
);
-- 5) Coins for each Skill (repeat per coin/skill)
INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill1_id, 1, '[On Hit] Gain 2 Poise next turn');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill2_id, 1, 'If target previously took damage this turn, deal +30% damage'),
(@skill2_id, 2, 'If target previously took damage this turn, deal +30% damage');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill3_id, 0, '[Combat Start] Gain 2 Slash DMG Up'),
(@skill3_id, 2, '[On Hit] Gain 2 Poise next turn');

-- 6) Status (standalone; create once per unique name)
INSERT IGNORE INTO `status` (`identity_id`,`status_name`, `infliction`, `count`)
VALUES (@identity_id,'Poise', 8, 0);

-- 8) Passive (standalone; link later if you add a junction)
INSERT INTO `passive` (`identity_id`,`pass_name`, `pass_type`, `cost`, `pass_description`)
VALUES (@identity_id,'Indiscriminate Art', 'GluttonyRes', 3, 'Deal and take +25% damage.'),
(@identity_id,'Hustle', 'Gluttonyowned', 3, '1 ally with the lowest Max HP deals and takes +20% damage.');

COMMIT;

-- 1) Sinner (use existing if it exists, otherwise create new)
INSERT IGNORE INTO `sinners` (`sinner_name`)
VALUES ('Meursault');
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Meursault' LIMIT 1);

-- 2) ID_Type
INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('LCB'), ('Tremor');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'LCB' LIMIT 1);

-- 3) Identity (uses @sinner_id, @type_id)
INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 1,
  'LCB Sinner',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Meursault_Full.png?b2b031=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Meursault_Full.png?b2b031=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Meursault_Full.png?b2b031=&format=original',
  0.5,          -- e.g. 1.0
  2,          -- e.g. 0.5
  1,         -- e.g. 1.5
  2,      -- e.g. 3
  3       -- e.g. 7
);
SET @identity_id = LAST_INSERT_ID();

-- 4) Skill(s) for this Identity (at least 3 typically)
-- Repeat this block per skill (SkillNum 1..n)
INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/Un%2C_Deux_Meursault_Icon.png/74px-Un%2C_Deux_Meursault_Icon.png?29e4da', 'Un Deux', 1, 0,
  'Blunt', 'Sloth', 1,
  16.6, 16.6, 11, 11
);
SET @skill1_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/Nailing_Fist_Meursault_Icon.png/74px-Nailing_Fist_Meursault_Icon.png?6c12b4', 'Nailing Fist', 2, 0,
  'Blunt', 'Pride', 1,
  13.8, 13.8, 15, 15
);
SET @skill2_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/Des_Coups_Meursault_Icon.png/74px-Des_Coups_Meursault_Icon.png?4aa501', 'Des Coups', 3, 0,
  'Blunt', 'Gloom', 1,
  33.2, 33.2, 12, 12
);
SET @skill3_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id, 'https://limbuscompany.wiki.gg/images/thumb/LCB_Sinner_Meursault_Guard_Icon.png/74px-LCB_Sinner_Meursault_Guard_Icon.png?cce4ab', 'Guard', 4, 0,
  'Guard', 'Sloth', 1,
  0, 0, 13, 13
);
-- 5) Coins for each Skill (repeat per coin/skill)
INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill1_id, 1, '[On Hit] Inflict 1 Tremor'),
(@skill1_id, 2, '[On Hit] Inflict 1 Tremor');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill2_id, 0, '[On Use] Gain 3 Defense Power Up next turn'),
(@skill2_id, 1, '[On Hit] Trigger Tremor Burst');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill3_id, 0, '[On Use] Gain 3 Protection next turn'),
(@skill3_id, 1, '[Heads Hit] Inflict 1 Tremor'),
(@skill3_id, 2, '[Heads Hit] Inflict 1 Tremor'),
(@skill3_id, 3, '[Heads Hit] Inflict 1 Tremor'),
(@skill3_id, 4, '[On Hit] Inflict +2 Tremor Count');

-- 6) Status (standalone; create once per unique name)
INSERT IGNORE INTO `status` (`identity_id`,`status_name`, `infliction`, `count`)
VALUES (@identity_id,'Tremor', 9, 2),(@identity_id,'Tremor Burst', 0, 2);

-- 8) Passive (standalone; link later if you add a junction)
INSERT INTO `passive` (`identity_id`,`pass_name`, `pass_type`, `cost`, `pass_description`)
VALUES (@identity_id,'Staunchness', 'Slothowned', 2, 'At less than 50% HP, gain 1 Protection at the start of the combat phase'),
(@identity_id,'Backup', 'Slothowned', 3, '1 ally with the highest Max HP takes -10% damage from attack Skills.');

COMMIT;

-- 1) Sinner (use existing if it exists, otherwise create new)
INSERT IGNORE INTO `sinners` (`sinner_name`)
VALUES ('Hong Lu');
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Hong Lu' LIMIT 1);

-- 2) ID_Type
INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('LCB'), ('Rupture'), ('Sinking');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'LCB' LIMIT 1);

-- 3) Identity (uses @sinner_id, @type_id)
INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 1,
  'LCB Sinner',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Hong_Lu_Full.png?6fc078=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Hong_Lu_Full.png?6fc078=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Hong_Lu_Full.png?6fc078=&format=original',
  0.5,          -- e.g. 1.0
  1,          -- e.g. 0.5
  2,         -- e.g. 1.5
  3,      -- e.g. 3
  6       -- e.g. 7
);
SET @identity_id = LAST_INSERT_ID();

-- 4) Skill(s) for this Identity (at least 3 typically)
-- Repeat this block per skill (SkillNum 1..n)
INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,
  'https://limbuscompany.wiki.gg/images/thumb/Pride1BG.png/112px-Pride1BG.png?338641', 'Downward Cleave', 1, 0,
  'Blunt', 'Pride', 1,
  12.1, 14.1, 11, 11
);
SET @skill1_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id, 'https://limbuscompany.wiki.gg/images/thumb/Dual_Strike_Hong_Lu_Icon.png/74px-Dual_Strike_Hong_Lu_Icon.png?6865ad', 'Duel Strike', 2, 0,
  'Slash', 'Sloth', 1,
  24.1, 29.4, 12, 14
);
SET @skill2_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/Whirlwind_Hong_Lu_Icon.png/74px-Whirlwind_Hong_Lu_Icon.png?a56906', 'Whirlwind', 3, 0,
  'Slash', 'Lust', 1,
  28.5, 37.1, 14, 18
);
SET @skill3_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id ,'https://limbuscompany.wiki.gg/images/thumb/LCB_Sinner_Hong_Lu_Guard_Icon.png/74px-LCB_Sinner_Hong_Lu_Guard_Icon.png?7506de', 'Guard', 4, 0,
  'Dodge', 'Sloth', 1,
  0, 0, 12, 12
);
-- 5) Coins for each Skill (repeat per coin/skill)
INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill1_id, 1, '[On Hit] Inflict 2 Sinking');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill2_id, 0, 'If user took no damage last turn, +1 Coin Power'),
(@skill2_id, 1, '[On Hit] Inflict 2 Sinking'),
(@skill2_id, 2, '[On Hit] Inflict 2 Rupture');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill3_id, 0, 'If user took no damage last turn, +2 Coin Power'),
(@skill3_id, 2, '[Heads Hit] Inflict 2 Attack Power Down'),
(@skill3_id, 2, '[On Hit] Inflict 2 Sinking'),
(@skill3_id, 2, '[On Hit] Inflict 2 Rupture');

-- 6) Status (standalone; create once per unique name)
INSERT IGNORE INTO `status` (`identity_id`,`status_name`, `infliction`, `count`)
VALUES (@identity_id,'Sinking', 12, -9),(@identity_id,'Rupture', 2, -9);

-- 8) Passive (standalone; link later if you add a junction)
INSERT INTO `passive` (`identity_id`,`pass_name`, `pass_type`, `cost`, `pass_description`)
VALUES (@identity_id,'Entertainment', 'Slothres', 2, 'Heal 6 SP next turn.'),
(@identity_id,'Frivolous Jokes', 'Slothowned', 5, 'At the start of the combat phase, the ally with the least SP heals 6 SP.');

COMMIT;

-- 1) Sinner (use existing if it exists, otherwise create new)
INSERT IGNORE INTO `sinners` (`sinner_name`)
VALUES ('Heathcliff');
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Heathcliff' LIMIT 1);

-- 2) ID_Type
INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('LCB'), ('Tremor');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'LCB' LIMIT 1);

-- 3) Identity (uses @sinner_id, @type_id)
INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 1,
  'LCB Sinner',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Heathcliff_Full.png?905095=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Heathcliff_Full.png?905095=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Heathcliff_Full.png?905095=&format=original',
  0.5,          -- e.g. 1.0
  2,          -- e.g. 0.5
  1,         -- e.g. 1.5
  2,      -- e.g. 3
  5       -- e.g. 7
);
SET @identity_id = LAST_INSERT_ID();

-- 4) Skill(s) for this Identity (at least 3 typically)
-- Repeat this block per skill (SkillNum 1..n)
INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id, 'https://limbuscompany.wiki.gg/images/thumb/Bat_Bash_Heathcliff_Icon.png/74px-Bat_Bash_Heathcliff_Icon.png?e351f7', 'Bat Bash', 1, 0,
  'Blunt', 'Envy', 1,
  11.3, 14.8, 11, 11
);
SET @skill1_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id, 'https://limbuscompany.wiki.gg/images/thumb/Smackdown_Heathcliff_Icon.png/74px-Smackdown_Heathcliff_Icon.png?7ed237', 'Smackdown', 2, 0,
  'Blunt', 'Wrath', 1,
  20.6, 27.2, 12, 12
);
SET @skill2_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id, 'https://limbuscompany.wiki.gg/images/thumb/Lust3BG.png/112px-Lust3BG.png?83bc60', 'Upheaval', 3, 0,
  'Blunt', 'Lust', 1,
  38.5, 44.5, 20, 22
);
SET @skill3_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id, 'https://limbuscompany.wiki.gg/images/thumb/LCB_Sinner_Heathcliff_Counter_Icon.png/74px-LCB_Sinner_Heathcliff_Counter_Icon.png?3b81ae', 'Counter', 4, 0,
  'Blunt', 'Envy', 1,
  11.4, 11.4, 11, 11
);
-- 5) Coins for each Skill (repeat per coin/skill)
INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill1_id, 1, '[On Hit] Inflict 3 Tremor');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill2_id, 0, '[On Use] Gain 1 Attack Power Up and 1 Damage up next turn'),
(@skill2_id, 1, '[Heads Hit] Inflict 2 Tremor');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill3_id, 1, '[Heads Hit] Next Coin has +2 Coin Power'),
(@skill3_id, 2, '[On Hit] Trigger Tremor Burst');

-- 6) Status (standalone; create once per unique name)
INSERT IGNORE INTO `status` (`identity_id`,`status_name`, `infliction`, `count`)
VALUES (@identity_id,'Tremor', 13, 0),(@identity_id,'Tremor Burst', 1, 0);

-- 8) Passive (standalone; link later if you add a junction)
INSERT INTO `passive` (`identity_id`,`pass_name`, `pass_type`, `cost`, `pass_description`)
VALUES (@identity_id,'Ressentiment', 'Envyres', 4, 'Deal +10% damage to targets with higher Max HP.'),
(@identity_id,'Spite-driven', 'Envyowned', 5, '1 ally with the lowest Max HP deals +10% Blunt damage.');

COMMIT;

-- 1) Sinner (use existing if it exists, otherwise create new)
INSERT IGNORE INTO `sinners` (`sinner_name`)
VALUES ('Ishmael');
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Ishmael' LIMIT 1);

-- 2) ID_Type
INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('LCB'), ('Tremor');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'LCB' LIMIT 1);

-- 3) Identity (uses @sinner_id, @type_id)
INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 1,
  'LCB Sinner',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Ishmael_Full.png?971b55=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Ishmael_Full.png?971b55=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Ishmael_Full.png?971b55=&format=original',
  0.5,          -- e.g. 1.0
  1,          -- e.g. 0.5
  2,         -- e.g. 1.5
  5,      -- e.g. 3
  8       -- e.g. 7
);
SET @identity_id = LAST_INSERT_ID();

-- 4) Skill(s) for this Identity (at least 3 typically)
-- Repeat this block per skill (SkillNum 1..n)
INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id, 'https://limbuscompany.wiki.gg/images/thumb/Loggerhead_Ishmael_Icon.png/74px-Loggerhead_Ishmael_Icon.png?d6dee6', 'Loggerhead', 1, 0,
  'Blunt', 'Wrath', 1,
  10.9, 10.9, 11, 12
);
SET @skill1_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id, 'https://limbuscompany.wiki.gg/images/thumb/Slide_Ishmael_Icon.png/74px-Slide_Ishmael_Icon.png?d313ca', 'Slide', 2, 0,
  'Blunt', 'Gluttony', 1,
  14.9, 14.9, 15, 16
);
SET @skill2_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/Shield_Bash_Ishmael_Icon.png/74px-Shield_Bash_Ishmael_Icon.png?8531b2', 'Shield Bash', 3, 0,
  'Blunt', 'Gloom', 1,
  19.8, 19.8, 20, 21
);
SET @skill3_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id, 'https://limbuscompany.wiki.gg/images/thumb/LCB_Sinner_Ishmael_Guard_Icon.png/74px-LCB_Sinner_Ishmael_Guard_Icon.png?3882fa', 'Guard', 4, 0,
  'Guard', 'Wrath', 1,
  0, 0, 10, 10
);
-- 5) Coins for each Skill (repeat per coin/skill)
INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill1_id, 1, '[On Hit] Inflict 1 Tremor Count');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill2_id, 0, '[Clash Win] Inflict 3 Defense Power Down'),
(@skill2_id, 1, '[On Hit] Inflict 3 Tremor');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill3_id, 1, '[On Hit] Trigger Tremor Burst; Inflict 1 Blunt Fragility');

-- 6) Status (standalone; create once per unique name)
INSERT IGNORE INTO `status` (`identity_id`,`status_name`, `infliction`, `count`)
VALUES (@identity_id,'Tremor', 6, 3),(@identity_id,'Tremor Burst', 1, 0);

-- 8) Passive (standalone; link later if you add a junction)
INSERT INTO `passive` (`identity_id`,`pass_name`, `pass_type`, `cost`, `pass_description`)
VALUES (@identity_id,'Last-ditch Struggle', 'Wrathowned', 3, 'At less than 25% HP, gain +1 Clash Power in a clash.'),
(@identity_id,'Determination to Survive', 'Wrathowned', 6, '1 ally with the least HP and less than 50% of Max HP gains +1 Clash Power in a clash.');

COMMIT;

-- 1) Sinner (use existing if it exists, otherwise create new)
INSERT IGNORE INTO `sinners` (`sinner_name`)
VALUES ('Rodion');
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Rodion' LIMIT 1);

-- 2) ID_Type
INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('LCB'), ('Bleed');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'LCB' LIMIT 1);

-- 3) Identity (uses @sinner_id, @type_id)
INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 1,
  'LCB Sinner',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Rodion_Full.png?494d06=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Rodion_Full.png?494d06=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Rodion_Full.png?494d06=&format=original',
  1,          -- e.g. 1.0
  0.5,          -- e.g. 0.5
  2,         -- e.g. 1.5
  2,      -- e.g. 3
  5       -- e.g. 7
);
SET @identity_id = LAST_INSERT_ID();

-- 4) Skill(s) for this Identity (at least 3 typically)
-- Repeat this block per skill (SkillNum 1..n)
INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/Gluttony1BG.png/112px-Gluttony1BG.png?c5adc5', 'Strike Down', 1, 0,
  'Slash', 'Gluttony', 1,
  13.3, 14.3, 11, 11
);
SET @skill1_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/Axe_Combo_Rodion_Icon.png/74px-Axe_Combo_Rodion_Icon.png?e2efac', 'Axe Combo', 2, 0,
  'Slash', 'Pride', 1,
  28.6, 34.6, 12, 12
);
SET @skill2_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/Slay_Rodion_Icon.png/74px-Slay_Rodion_Icon.png?c62fa4', 'Slay', 3, 0,
  'Slash', 'Wrath', 1,
  40.1, 52.9, 12, 13
);
SET @skill3_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/LCB_Sinner_Rodion_Counter_Icon.png/74px-LCB_Sinner_Rodion_Counter_Icon.png?9e8453', 'Counter', 4, 0,
  'Slash', 'Wrath', 1,
  11, 11, 11, 11
);
-- 5) Coins for each Skill (repeat per coin/skill)
INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill1_id, 1, '[On Hit] Inflict 2 Bleed');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill2_id, 1, '[On Hit] Inflict 2 Bleed'),
(@skill2_id, 2, '[On Hit] Inflict 2 Bleed'),
(@skill2_id, 2, '[Heads Hit]Inflict +1 Bleed Count');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill3_id, 0, '+1 Final Power when below 0 SP'),
(@skill3_id, 1, '[Heads Hit] Inflict 1 Bleed'),
(@skill3_id, 2, '[Heads Hit] Inflict 1 Bleed'),
(@skill3_id, 3, '[Heads Hit] Inflict 1 Bleed'),
(@skill3_id, 4, '[On Hit] If target has 6+ Bleed, deal +20% damage');

-- 6) Status (standalone; create once per unique name)
INSERT IGNORE INTO `status` (`identity_id`,`status_name`, `infliction`, `count`)
VALUES (@identity_id,'Bleed', 17, 2);

-- 8) Passive (standalone; link later if you add a junction)
INSERT INTO `passive` (`identity_id`,`pass_name`, `pass_type`, `cost`, `pass_description`)
VALUES (@identity_id,'Sever Evil', 'Wrathowned', 5, '[On Hit] Inflict 1 Bleed at a 50% chance.'),
(@identity_id,'Gambler', 'Wrathowned', 5, '1 ally with the most HP deals +20% damage with Heads Coins.');

COMMIT;

-- 1) Sinner (use existing if it exists, otherwise create new)
INSERT IGNORE INTO `sinners` (`sinner_name`)
VALUES ('Sinclair');
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Sinclair' LIMIT 1);

-- 2) ID_Type
INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('LCB'), ('Rupture');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'LCB' LIMIT 1);

-- 3) Identity (uses @sinner_id, @type_id)
INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 1,
  'LCB Sinner',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Sinclair_Full.png?8f58d1=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Sinclair_Full.png?8f58d1=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Sinclair_Full.png?8f58d1=&format=original',
  1,          -- e.g. 1.0
  2,          -- e.g. 0.5
  0.5,         -- e.g. 1.5
  3,      -- e.g. 3
  7       -- e.g. 7
);
SET @identity_id = LAST_INSERT_ID();

-- 4) Skill(s) for this Identity (at least 3 typically)
-- Repeat this block per skill (SkillNum 1..n)
INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/Downward_Swing_Sinclair_Icon.png/74px-Downward_Swing_Sinclair_Icon.png?fa0fbe', 'Downward Swing', 1, 0,
  'Slash', 'Pride', 1,
  14.5, 15.6, 11, 11
);
SET @skill1_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/Halberd_Combo_Sinclair_Icon.png/74px-Halberd_Combo_Sinclair_Icon.png?d4e1e7', 'Halberd Combo', 2, 0,
  'Slash', 'Wrath', 1,
  26.6, 39.9, 10, 10
);
SET @skill2_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/Ravaging_Cut_Sinclair_Icon.png/74px-Ravaging_Cut_Sinclair_Icon.png?11d35f', 'Ravaging Cut', 3, 0,
  'Slash', 'Envy', 1,
  39.5, 47.3, 14, 14
);
SET @skill3_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id, 'https://limbuscompany.wiki.gg/images/thumb/LCB_Sinner_Sinclair_Counter_Icon.png/74px-LCB_Sinner_Sinclair_Counter_Icon.png?4e005e', 'Counter', 4, 0,
  'Slash', 'Pride', 1,
  12.2, 12.2, 11, 11
);
-- 5) Coins for each Skill (repeat per coin/skill)
INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill1_id, 1, '[On Hit] Inflict 2 Rupture');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill2_id, 0, '[Clash Win] +30% damage');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill3_id, 0, '[Clash Win] Gain 1 Attack Power Up'),
(@skill3_id, 1, '[Heads Hit] Inflict 1 Rupture'),
(@skill3_id, 2, '[Heads Hit] Inflict 1 Rupture'),
(@skill3_id, 3, '[Heads Hit] Inflict 1 Rupture');

-- 6) Status (standalone; create once per unique name)
INSERT IGNORE INTO `status` (`identity_id`,`status_name`, `infliction`, `count`)
VALUES (@identity_id,'Rupture', 9, -12);

-- 8) Passive (standalone; link later if you add a junction)
INSERT INTO `passive` (`identity_id`,`pass_name`, `pass_type`, `cost`, `pass_description`)
VALUES (@identity_id,'Determine', 'Prideowned', 3, 'When an ally is defeated, gain 1 Attack Power Up next turn.'),
(@identity_id,'Conscience', 'Prideowned', 3, '1 ally with the least SP gains 1 Attack Power Up the turn after an ally is defeated.');

COMMIT;

-- 1) Sinner (use existing if it exists, otherwise create new)
INSERT IGNORE INTO `sinners` (`sinner_name`)
VALUES ('Outis');
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Outis' LIMIT 1);

-- 2) ID_Type
INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('LCB'), ('Rupture');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'LCB' LIMIT 1);

-- 3) Identity (uses @sinner_id, @type_id)
INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 1,
  'LCB Sinner',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Outis_Full.png?ee0576=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Outis_Full.png?ee0576=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Outis_Full.png?ee0576=&format=original',
  2,          -- e.g. 1.0
  1,          -- e.g. 0.5
  0.5,         -- e.g. 1.5
  3,      -- e.g. 3
  7       -- e.g. 7
);
SET @identity_id = LAST_INSERT_ID();

-- 4) Skill(s) for this Identity (at least 3 typically)
-- Repeat this block per skill (SkillNum 1..n)
INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/Pulled_Blade_Outis_Icon.png/74px-Pulled_Blade_Outis_Icon.png?6b57fc', 'Pulled Blade', 1, 0,
  'Pierce', 'Sloth', 1,
  26.9, 29.3, 9, 9
);
SET @skill1_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id, 'https://limbuscompany.wiki.gg/images/thumb/Backslash_Outis_Icon.png/74px-Backslash_Outis_Icon.png?3b8131', 'Backslash', 2, 0,
  'Slash', 'Pride', 1,
  25, 32.5, 13, 13
);
SET @skill2_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id, 'https://limbuscompany.wiki.gg/images/thumb/Gloom3BG.png/112px-Gloom3BG.png?5781f9', 'Piercing Thrust', 3, 0,
  'Pierce', 'Gloom', 1,
  24.9, 32, 21, 21
);
SET @skill3_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/LCB_Sinner_Outis_Evade_Icon.png/74px-LCB_Sinner_Outis_Evade_Icon.png?545b40', 'Evade', 4, 0,
  'Dodge', 'Sloth', 1,
  0, 0, 12, 12
);
-- 5) Coins for each Skill (repeat per coin/skill)
INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill1_id, 2, '[On Hit] Inflict 2 Rupture'),
(@skill1_id, 3, '[Heads Hit] Inflict 1 Rupture');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill2_id, 1, 'If user’s speed is higher than target’s, +20% Damage'),
(@skill2_id, 2, 'If user’s speed is higher than target’s, +20% Damage');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill3_id, 0, 'If target’s HP is above 50%, deal +20% damage'),
(@skill3_id, 1, '[On Hit] Inflict +1 Rupture Count');

-- 6) Status (standalone; create once per unique name)
INSERT IGNORE INTO `status` (`identity_id`,`status_name`, `infliction`, `count`)
VALUES (@identity_id,'Rupture', 9, -13);

-- 8) Passive (standalone; link later if you add a junction)
INSERT INTO `passive` (`identity_id`,`pass_name`, `pass_type`, `cost`, `pass_description`)
VALUES (@identity_id,'Executor', 'Slothowned', 4, 'If target’s SP is below 0, deal +10% damage.'),
(@identity_id,'Military Mindset', 'Slothowned', 5, '1 ally with the most HP deals +30% damage to enemies below 0 SP.');

COMMIT;

-- 1) Sinner (use existing if it exists, otherwise create new)
INSERT IGNORE INTO `sinners` (`sinner_name`)
VALUES ('Gregor');
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Gregor' LIMIT 1);

-- 2) ID_Type
INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('LCB'), ('Rupture');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'LCB' LIMIT 1);

-- 3) Identity (uses @sinner_id, @type_id)
INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 1,
  'LCB Sinner',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Gregor_Full.png?3d05c4=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Gregor_Full.png?3d05c4=&format=original',
  'https://limbuscompany.wiki.gg/images/LCB_Sinner_Gregor_Full.png?3d05c4=&format=original',
  2,          -- e.g. 1.0
  1,          -- e.g. 0.5
  0.5,         -- e.g. 1.5
  3,      -- e.g. 3
  7       -- e.g. 7
);
SET @identity_id = LAST_INSERT_ID();

-- 4) Skill(s) for this Identity (at least 3 typically)
-- Repeat this block per skill (SkillNum 1..n)
INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id, 'https://limbuscompany.wiki.gg/images/thumb/Swipe_Gregor_Icon.png/74px-Swipe_Gregor_Icon.png?353a0f', 'Swipe', 1, 0,
  'Slash', 'Gloom', 1,
  14.9, 14.9, 11, 11
);
SET @skill1_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/Jag_Gregor_Icon.png/74px-Jag_Gregor_Icon.png?b759d8', 'Jag', 2, 0,
  'Pierce', 'Gluttony', 1,
  16.9, 16.9, 15, 15
);
SET @skill2_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/Chop_Up_Gregor_Icon.png/74px-Chop_Up_Gregor_Icon.png?e1eb79', 'Chop Up', 3, 0,
  'Pierce', 'Sloth', 1,
  16.2, 23.8, 14, 14
);
SET @skill3_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/LCB_Sinner_Gregor_Guard_Icon.png/74px-LCB_Sinner_Gregor_Guard_Icon.png?24b95d', 'Guard', 4, 0,
  'Guard', 'Gloom', 1,
  0, 0, 11, 11
);
-- 5) Coins for each Skill (repeat per coin/skill)
INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill1_id, 1, '[On Hit] Inflict 4 Rupture');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill2_id, 1, '[On Hit] Inflict +1 Rupture Count'),
(@skill2_id, 1, '[Heads Hit] Inflict 1 Pierce Fragility'),
(@skill2_id, 1, '[Heads Hit] Inflict 2 ruptureRupture');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill3_id, 1, '[On Hit] If target has Rupture, +10% Damage'),
(@skill3_id, 2, '[On Hit] If target has Rupture, +10% Damage'),
(@skill3_id, 2, '[Heads Hit] Heal by 30% of damage dealt');


-- 6) Status (standalone; create once per unique name)
INSERT IGNORE INTO `status` (`identity_id`,`status_name`, `infliction`, `count`)
VALUES (@identity_id,'Rupture', 12, -5);

-- 8) Passive (standalone; link later if you add a junction)
INSERT INTO `passive` (`identity_id`,`pass_name`, `pass_type`, `cost`, `pass_description`)
VALUES (@identity_id,'Forced to Survive', 'Gloomowned', 3, 'Heal 5 HP at the start of the combat phase.'),
(@identity_id,'Gene Code G-0', 'Gloomowned', 3, 'At the start of the combat phase, the ally with the least HP heals 5 HP.');

COMMIT;

START TRANSACTION;

-- 1) Sinner (use existing if it exists, otherwise create new)
INSERT IGNORE INTO `sinners` (`sinner_name`)
VALUES ('Gregor');
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Gregor' LIMIT 1);

-- 2) ID_Type
INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Fixer'), ('Liu Association'), ('Burn');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Liu Association' LIMIT 1);

-- 3) Identity (uses @sinner_id, @type_id)
INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 2,
  'Liu Association South Section 6',
  'https://limbuscompany.wiki.gg/images/Liu_Assoc._South_Section_6_Gregor_Full.png?791a31=&format=original',
  'https://limbuscompany.wiki.gg/images/Liu_Assoc._South_Section_6_Gregor_Full.png?791a31=&format=original',
  'https://limbuscompany.wiki.gg/images/Liu_Assoc._South_Section_6_Gregor_Full_Uptied.png?40f24a=&format=original',
  0.5,          -- e.g. 1.0
  1,          -- e.g. 0.5
  2,         -- e.g. 1.5
  3,      -- e.g. 3
  7       -- e.g. 7
);
SET @identity_id = LAST_INSERT_ID();

-- 4) Skill(s) for this Identity (at least 3 typically)
-- Repeat this block per skill (SkillNum 1..n)
INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id, 'https://limbuscompany.wiki.gg/images/thumb/Single-point_Stab_Gregor_Icon.png/74px-Single-point_Stab_Gregor_Icon.png?5840f5', 'Single-point Stab', 1, 0,
  'Blunt', 'Wrath', 1,
  20.8, 24.3, 8, 10
);
SET @skill1_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/Rush_Down_Gregor_Icon.png/74px-Rush_Down_Gregor_Icon.png?b299ac', 'Rush Down', 2, 0,
  'Blunt', 'Lust', 1,
  38.3, 45.5, 11, 14
);
SET @skill2_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/Sloth3BG.png/112px-Sloth3BG.png?799553', 'Perfected Palm Strike', 3, 0,
  'Blunt', 'Sloth', 1,
  43.1, 58.7, 12, 12
);
SET @skill3_id = LAST_INSERT_ID();

INSERT INTO `skill` (
  `identity_id`,
  `image`, `skill_name`, `skill_num`, `skill_sub`,
  `skill_type`, `skill_affinity`, `atk_weight`,
  `min_dam`, `max_dam`, `power`, `max_power`
) VALUES (
  @identity_id,'https://limbuscompany.wiki.gg/images/thumb/Liu_Section_6_Gregor_Guard_Icon.png/74px-Liu_Section_6_Gregor_Guard_Icon.png?2106a0', 'Guard', 4, 0,
  'Guard', 'Sloth', 1,
  0, 0, 13, 13
);
-- 5) Coins for each Skill (repeat per coin/skill)
INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill1_id, 1, '[On Hit] Inflict 1 Burn'),
(@skill1_id, 1, '[Heads Hit] Inflict 1 Burn'),
(@skill1_id, 2, '[On Hit] Inflict 1 Burn'),
(@skill1_id, 2, '[Heads Hit] Inflict 1 Burn');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill2_id, 1, '[On Hit] Inflict 1 Burn'),
(@skill2_id, 2, '[On Hit] Inflict 1 Burn'),
(@skill2_id, 3, '[On Hit] Inflict 3 Burn'),
(@skill2_id, 3, '[on Hit] If target has 6+ burnBurnClick to see description, gain 1 Attack Power UpClick to see description next turn');

INSERT INTO `coins` (`skill_id`, `coin_num`, `coin_description`)
VALUES
(@skill3_id, 1, '[On Hit] Inflict 1 Burn'),
(@skill3_id, 2, '[On Hit] Inflict 1 Burn'),
(@skill3_id, 3, '[On Hit] Inflict 1 Burn'),
(@skill3_id, 4, '[On Hit] Inflict 1 Burn');


-- 6) Status (standalone; create once per unique name)
INSERT IGNORE INTO `status` (`identity_id`,`status_name`, `infliction`, `count`)
VALUES (@identity_id,'burn', 26, 0);

-- 8) Passive (standalone; link later if you add a junction)
INSERT INTO `passive` (`identity_id`,`pass_name`, `pass_type`, `cost`, `pass_description`)
VALUES (@identity_id,'Ignition', 'Slothowned', 3, 'The 3rd and subsequent Coins of a skill inflict 1 Burn on hit.'),
(@identity_id,'Rushing Heart', 'Slothowned', 5, '1 ally with the slowest Speed deals +30% damage with their 4th and subsequent Coins.');

COMMIT;

START TRANSACTION;

-- 1) Sinner (Outis already exists, but we'll reference it)
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Outis' LIMIT 1);

-- 2) ID_Type (Fixer type - add if it doesn't exist)
INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Fixer');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Fixer' LIMIT 1);

-- 3) Identity - Molar Office Fixer Outis (3-star)
INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Molar Office Fixer',
  'https://limbuscompany.wiki.gg/images/Molar_Office_Fixer_Outis_Full.png?d8ca8f=&format=original',  -- Profile image URL - add manually
  'https://limbuscompany.wiki.gg/images/Molar_Office_Fixer_Outis_Full.png?d8ca8f=&format=original',  -- img1 URL - add manually (base art)
  'https://limbuscompany.wiki.gg/images/Molar_Office_Fixer_Outis_Full_Uptied.png?f6e6eb=&format=original',  -- img2 URL - add manually (uptied art for 3-star)
  1.0,   -- Blunt resistance (placeholder - update with actual value)
  0.5,   -- Slash resistance (placeholder - update with actual value)
  1.5,   -- Pierce resistance (placeholder - update with actual value)
  3,     -- Speed min (placeholder - update with actual value)
  7      -- Speed max (placeholder - update with actual value)
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

-- 1) Sinner (Gregor already exists, but we'll reference it)
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Gregor' LIMIT 1);

-- 2) ID_Type (Heishou Pack type - add if it doesn't exist)
INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Heishou Pack');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Heishou Pack' LIMIT 1);

-- 3) Identity - Heishou Pack - Si Branch Gregor
INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Heishou Pack - Si Branch',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_Si_Branch_Gregor_Full.png?b59501=&format=original',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_Si_Branch_Gregor_Full.png?b59501=&format=original',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_Si_Branch_Gregor_Full_Uptied.png?d7d0d1=&format=original', 
  1.5,
  0.5,
  1.0,
  3,
  7
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Outis' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Heishou Pack');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Heishou Pack' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Heishou Pack - Mao Branch',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_Mao_Branch_Outis_Full.png?af43a1=&format=original',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_Mao_Branch_Outis_Full.png?af43a1=&format=original',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_Mao_Branch_Outis_Full_Uptied.png?6c0e1f=&format=original',
  1.5,   -- Blunt resistance
  0.5,   -- Slash resistance
  1.0,   -- Pierce resistance
  4,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Sinclair' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Heishou Pack');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Heishou Pack' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Heishou Pack - You Branch',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_You_Branch_Sinclair_Full.png?ba1fd5=&format=original',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_You_Branch_Sinclair_Full.png?ba1fd5=&format=original',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_You_Branch_Sinclair_Full_Uptied.png?2c558a=&format=original',
  1.5,   -- Blunt resistance
  0.5,   -- Slash resistance
  1.0,   -- Pierce resistance
  4,     -- Speed min
  6      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Rodion' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Heishou Pack');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Heishou Pack' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Heishou Pack - Si Branch',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_Si_Branch_Rodion_Full.png?af678d=&format=original',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_Si_Branch_Rodion_Full.png?af678d=&format=original',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_Si_Branch_Rodion_Full_Uptied.png?42bd82=&format=original',
  1.5,   -- Blunt resistance
  0.5,   -- Slash resistance
  1.0,   -- Pierce resistance
  3,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Rodion' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Lobotomy E.G.O.');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Lobotomy E.G.O.' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'The Sword Sharpened with Tears',
  'https://limbuscompany.wiki.gg/images/Lobotomy_E.G.O_The_Sword_Sharpened_with_Tears_Rodion_Full.png?bb443b=&format=original',
  'https://limbuscompany.wiki.gg/images/Lobotomy_E.G.O_The_Sword_Sharpened_with_Tears_Rodion_Full.png?bb443b=&format=original',
  'https://limbuscompany.wiki.gg/images/Lobotomy_E.G.O_The_Sword_Sharpened_with_Tears_Rodion_Full_Uptied.png?876569=&format=original',
  1.5,   -- Blunt resistance
  1.0,   -- Slash resistance
  0.5,   -- Pierce resistance
  4,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Ishmael' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Jeong\'s Office');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Jeong\'s Office' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Jeong Office Rep',
  'https://limbuscompany.wiki.gg/images/Jeong%27s_Office_Rep_Ishmael_Full.png?45c8a5=&format=original',
  'https://limbuscompany.wiki.gg/images/Jeong%27s_Office_Rep_Ishmael_Full.png?45c8a5=&format=original',
  'https://limbuscompany.wiki.gg/images/Jeong%27s_Office_Rep_Ishmael_Full_Uptied.png?417f56=&format=original',
  1.5,   -- Blunt resistance
  0.5,   -- Slash resistance
  1.0,   -- Pierce resistance
  3,     -- Speed min
  8      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Ishmael' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Family');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Family' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Family Hierarch Candidate',
  'https://limbuscompany.wiki.gg/images/Family_Hierarch_Candidate_Ishmael_Full.png?a50092=&format=original',
  'https://limbuscompany.wiki.gg/images/Family_Hierarch_Candidate_Ishmael_Full.png?a50092=&format=original',
  'https://limbuscompany.wiki.gg/images/Family_Hierarch_Candidate_Ishmael_Full_Uptied.png?c0c046=&format=original',
  0.5,   -- Blunt resistance
  1.0,   -- Slash resistance
  1.5,   -- Pierce resistance
  3,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Heathcliff' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Heishou Pack');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Heishou Pack' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Heishou Pack - You Branch Adept',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_You_Branch_Adept_Heathcliff_Full.png?60cf59=&format=original',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_You_Branch_Adept_Heathcliff_Full.png?60cf59=&format=original',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_You_Branch_Adept_Heathcliff_Full_Uptied.png?603bfe=&format=original',
  1.5,   -- Blunt resistance
  0.5,   -- Slash resistance
  1.0,   -- Pierce resistance
  4,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Heathcliff' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Wild Hunt');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Wild Hunt' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Wild Hunt',
  'https://limbuscompany.wiki.gg/images/Wild_Hunt_Heathcliff_Full.png?a19c0f=&format=original',
  'https://limbuscompany.wiki.gg/images/Wild_Hunt_Heathcliff_Full.png?a19c0f=&format=original',
  'https://limbuscompany.wiki.gg/images/Wild_Hunt_Heathcliff_Full_Uptied.png?37f62c=&format=original',
  1.5,   -- Blunt resistance
  0.5,   -- Slash resistance
  1.0,   -- Pierce resistance
  3,     -- Speed min
  8      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Hong Lu' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('The Lord of Hongyuan');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'The Lord of Hongyuan' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'The Lord of Hongyuan',
  'https://limbuscompany.wiki.gg/images/The_Lord_of_Hongyuan_Hong_Lu_Full.png?a8c6d2=&format=original',
  'https://limbuscompany.wiki.gg/images/The_Lord_of_Hongyuan_Hong_Lu_Full.png?a8c6d2=&format=original',
  'https://limbuscompany.wiki.gg/images/The_Lord_of_Hongyuan_Hong_Lu_Full_Uptied.png?89a2b2=&format=original',
  1.5,   -- Blunt resistance
  0.5,   -- Slash resistance
  1.0,   -- Pierce resistance
  4,     -- Speed min
  8      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Hong Lu' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('District 20');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'District 20' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'District 20 Yurodivy',
  'https://limbuscompany.wiki.gg/images/District_20_Yurodivy_Hong_Lu_Full.png?7b50c0=&format=original',
  'https://limbuscompany.wiki.gg/images/District_20_Yurodivy_Hong_Lu_Full.png?7b50c0=&format=original',
  'https://limbuscompany.wiki.gg/images/District_20_Yurodivy_Hong_Lu_Full_Uptied.png?f03cc5=&format=original',
  1.5,   -- Blunt resistance
  0.5,   -- Slash resistance
  1.0,   -- Pierce resistance
  3,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Meursault' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('The Thumb');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'The Thumb' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'The Thumb East Capo IIII',
  'https://limbuscompany.wiki.gg/images/The_Thumb_East_Capo_IIII_Meursault_Full.png?6f0776=&format=original',
  'https://limbuscompany.wiki.gg/images/The_Thumb_East_Capo_IIII_Meursault_Full.png?6f0776=&format=original',
  'https://limbuscompany.wiki.gg/images/The_Thumb_East_Capo_IIII_Meursault_Full_Uptied.png?852dca=&format=original',
  1.5,   -- Blunt resistance
  1.0,   -- Slash resistance
  0.5,   -- Pierce resistance
  4,     -- Speed min
  6      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Meursault' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Dieci Association');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Dieci Association' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Dieci Assoc. South Section 4 Director',
  'https://limbuscompany.wiki.gg/images/Dieci_Assoc._South_Section_4_Director_Meursault_Full.png?f83b51=&format=original',
  'https://limbuscompany.wiki.gg/images/Dieci_Assoc._South_Section_4_Director_Meursault_Full.png?f83b51=&format=original',
  'https://limbuscompany.wiki.gg/images/Dieci_Assoc._South_Section_4_Director_Meursault_Full_Uptied.png?81073e=&format=original',
  0.5,   -- Blunt resistance
  1.5,   -- Slash resistance
  1.0,   -- Pierce resistance
  4,     -- Speed min
  6      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();
  
COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Ryoshu' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('The Lord of Hongyuan');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'The Lord of Hongyuan' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Drifting Blade of Hongyuan',
  'https://limbuscompany.wiki.gg/images/Drifting_Blade_of_Hongyuan_Ryōshū_Full.png?e64962=&format=original',
  'https://limbuscompany.wiki.gg/images/Drifting_Blade_of_Hongyuan_Ryōshū_Full.png?e64962=&format=original',
  'https://limbuscompany.wiki.gg/images/Drifting_Blade_of_Hongyuan_Ryōshū_Full_Uptied.png?b71e97=&format=original',
  1.0,   -- Blunt resistance
  1.5,   -- Slash resistance
  0.5,   -- Pierce resistance
  4,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Ryoshu' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('N Corp. E.G.O.');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'N Corp. E.G.O.' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'N Corp. E.G.O::Contempt, Awe',
  'https://limbuscompany.wiki.gg/images/N_Corp._E.G.O_Contempt%2C_Awe_Ryōshū_Full.png?a15c48=&format=original',
  'https://limbuscompany.wiki.gg/images/N_Corp._E.G.O_Contempt%2C_Awe_Ryōshū_Full.png?a15c48=&format=original',
  'https://limbuscompany.wiki.gg/images/N_Corp._E.G.O_Contempt%2C_Awe_Ryōshū_Full_Uptied.png?e7736e=&format=original',
  1.5,   -- Blunt resistance
  1.0,   -- Slash resistance
  0.5,   -- Pierce resistance
  4,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Ryoshu' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Edgar Family');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Edgar Family' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Edgar Family Chief Butler',
  'https://limbuscompany.wiki.gg/images/Edgar_Family_Chief_Butler_Ryōshū_Full.png?ed0bab=&format=original',
  'https://limbuscompany.wiki.gg/images/Edgar_Family_Chief_Butler_Ryōshū_Full.png?ed0bab=&format=original',
  'https://limbuscompany.wiki.gg/images/Edgar_Family_Chief_Butler_Ryōshū_Full_Uptied.png?9aefb3=&format=original',
  0.5,   -- Blunt resistance
  1.0,   -- Slash resistance
  1.5,   -- Pierce resistance
  3,     -- Speed min
  8      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Don Quixote' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Cinq Association');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Cinq Association' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Cinq Assoc. East Section 3',
  'https://limbuscompany.wiki.gg/images/Cinq_Assoc._East_Section_3_Don_Quixote_Full.png?ec3d16=&format=original',
  'https://limbuscompany.wiki.gg/images/Cinq_Assoc._East_Section_3_Don_Quixote_Full.png?ec3d16=&format=original',
  'https://limbuscompany.wiki.gg/images/Cinq_Assoc._East_Section_3_Don_Quixote_Full_Uptied.png?1b7126=&format=original',
  1.0,   -- Blunt resistance
  1.5,   -- Slash resistance
  0.5,   -- Pierce resistance
  4,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Don Quixote' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Heishou Pack');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Heishou Pack' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Heishou Pack - Wei Branch',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_Wei_Branch_Don_Quixote_Full.png?5c62c6=&format=original',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_Wei_Branch_Don_Quixote_Full.png?5c62c6=&format=original',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_Wei_Branch_Don_Quixote_Full_Uptied.png?f09d54=&format=original',
  1.0,   -- Blunt resistance
  0.5,   -- Slash resistance
  1.5,   -- Pierce resistance
  4,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Don Quixote' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Lobotomy E.G.O.');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Lobotomy E.G.O.' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Lobotomy E.G.O::In the Name of Love and Hate',
  'https://limbuscompany.wiki.gg/images/Lobotomy_E.G.O_In_the_Name_of_Love_and_Hate_Don_Quixote_Full.png?1e6d1e=&format=original',
  'https://limbuscompany.wiki.gg/images/Lobotomy_E.G.O_In_the_Name_of_Love_and_Hate_Don_Quixote_Full.png?1e6d1e=&format=original',
  'https://limbuscompany.wiki.gg/images/Lobotomy_E.G.O_In_the_Name_of_Love_and_Hate_Don_Quixote_Full_Uptied.png?5b6d24=&format=original',
  1.0,   -- Blunt resistance
  1.5,   -- Slash resistance
  0.5,   -- Pierce resistance
  4,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Faust' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Lobotomy E.G.O.');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Lobotomy E.G.O.' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Lobotomy E.G.O::Regret',
  'https://limbuscompany.wiki.gg/images/Lobotomy_E.G.O_Regret_Faust_Full.png?4e0ac6=&format=original',
  'https://limbuscompany.wiki.gg/images/Lobotomy_E.G.O_Regret_Faust_Full.png?4e0ac6=&format=original',
  'https://limbuscompany.wiki.gg/images/Lobotomy_E.G.O_Regret_Faust_Full_Uptied.png?3a93aa=&format=original',
  1.0,   -- Blunt resistance
  0.5,   -- Slash resistance
  1.5,   -- Pierce resistance
  3,     -- Speed min
  6      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Faust' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Heishou Pack');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Heishou Pack' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Heishou Pack - Mao Branch Adept',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_Mao_Branch_Adept_Faust_Full.png?cb56cf=&format=original',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_Mao_Branch_Adept_Faust_Full.png?cb56cf=&format=original',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_Mao_Branch_Adept_Faust_Full_Uptied.png?497787=&format=original',
  1.5,   -- Blunt resistance
  0.5,   -- Slash resistance
  1.0,   -- Pierce resistance
  4,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Faust' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Shi Association');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Shi Association' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Shi Assoc. East Section 3',
  'https://limbuscompany.wiki.gg/images/Shi_Assoc._East_Section_3_Faust_Full.png?418a43=&format=original',
  'https://limbuscompany.wiki.gg/images/Shi_Assoc._East_Section_3_Faust_Full.png?418a43=&format=original',
  'https://limbuscompany.wiki.gg/images/Shi_Assoc._East_Section_3_Faust_Full_Uptied.png?3cdcd6=&format=original',
  1.5,   -- Blunt resistance
  1.0,   -- Slash resistance
  0.5,   -- Pierce resistance
  3,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Yi Sang' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Heishou Pack');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Heishou Pack' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Heishou Pack - Wu Branch Adept',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_Wu_Branch_Adept_Yi_Sang_Full.png?194ec3=&format=original',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_Wu_Branch_Adept_Yi_Sang_Full.png?194ec3=&format=original',
  'https://limbuscompany.wiki.gg/images/Heishou_Pack_-_Wu_Branch_Adept_Yi_Sang_Full_Uptied.png?1de9c5=&format=original',
  1.0,   -- Blunt resistance
  0.5,   -- Slash resistance
  1.5,   -- Pierce resistance
  4,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Yi Sang' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('N Corp. E.G.O.');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'N Corp. E.G.O.' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'N Corp. E.G.O::Fell Bullet',
  'https://limbuscompany.wiki.gg/images/N_Corp._E.G.O_Fell_Bullet_Yi_Sang_Full.png?7afbd6=&format=original',
  'https://limbuscompany.wiki.gg/images/N_Corp._E.G.O_Fell_Bullet_Yi_Sang_Full.png?7afbd6=&format=original',
  'https://limbuscompany.wiki.gg/images/N_Corp._E.G.O_Fell_Bullet_Yi_Sang_Full_Uptied.png?f377fb=&format=original',
  1.5,   -- Blunt resistance
  0.5,   -- Slash resistance
  1.0,   -- Pierce resistance
  4,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Yi Sang' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Lobotomy E.G.O.');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Lobotomy E.G.O.' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Lobotomy E.G.O::Solemn Lament',
  'https://limbuscompany.wiki.gg/images/Lobotomy_E.G.O_Solemn_Lament_Yi_Sang_Full.png?5f1e39=&format=original',
  'https://limbuscompany.wiki.gg/images/Lobotomy_E.G.O_Solemn_Lament_Yi_Sang_Full.png?5f1e39=&format=original',
  'https://limbuscompany.wiki.gg/images/Lobotomy_E.G.O_Solemn_Lament_Yi_Sang_Full_Uptied.png?741d31=&format=original',
  1.5,   -- Blunt resistance
  1.0,   -- Slash resistance
  0.5,   -- Pierce resistance
  3,     -- Speed min
  8      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Faust' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Wuthering Heights');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Wuthering Heights' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 2,
  'Wuthering Heights Butler',
  'https://limbuscompany.wiki.gg/images/Wuthering_Heights_Butler_Faust_Full.png?4277bb=&format=original',
  'https://limbuscompany.wiki.gg/images/Wuthering_Heights_Butler_Faust_Full.png?4277bb=&format=original',
  'https://limbuscompany.wiki.gg/images/Wuthering_Heights_Butler_Faust_Full_Uptied.png?64781f=&format=original',
  0.5,   -- Blunt resistance
  1.0,   -- Slash resistance
  1.5,   -- Pierce resistance
  3,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Ryoshu' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('District 20');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'District 20' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 2,
  'District 20 Yurodivy',
  'https://limbuscompany.wiki.gg/images/District_20_Yurodivy_Ryōshū_Full.png?6d8207=&format=original',
  'https://limbuscompany.wiki.gg/images/District_20_Yurodivy_Ryōshū_Full.png?6d8207=&format=original',
  'https://limbuscompany.wiki.gg/images/District_20_Yurodivy_Ryōshū_Full_Uptied.png?a83306=&format=original',
  1.5,   -- Blunt resistance
  1.0,   -- Slash resistance
  0.5,   -- Pierce resistance
  4,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Outis' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Seven Association');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Seven Association' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Seven Assoc. South Section 6 Director',
  'https://limbuscompany.wiki.gg/images/Seven_Assoc._South_Section_6_Director_Outis_Full.png?171270=&format=original',
  'https://limbuscompany.wiki.gg/images/Seven_Assoc._South_Section_6_Director_Outis_Full.png?171270=&format=original',
  'https://limbuscompany.wiki.gg/images/Seven_Assoc._South_Section_6_Director_Outis_Full_Uptied.png?94753d=&format=original',
  0.5,   -- Blunt resistance
  1.5,   -- Slash resistance
  1.0,   -- Pierce resistance
  5,     -- Speed min
  8      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Outis' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('T Corp.');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'T Corp.' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'T Corp. Class 3 VDCU Staff',
  'https://limbuscompany.wiki.gg/images/T_Corp._Class_3_VDCU_Staff_Outis_Full.png?bf7506=&format=original',
  'https://limbuscompany.wiki.gg/images/T_Corp._Class_3_VDCU_Staff_Outis_Full.png?bf7506=&format=original',
  'https://limbuscompany.wiki.gg/images/T_Corp._Class_3_VDCU_Staff_Outis_Full_Uptied.png?998e4c=&format=original',
  0.5,   -- Blunt resistance
  1.0,   -- Slash resistance
  1.5,   -- Pierce resistance
  4,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Outis' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Wuthering Heights');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Wuthering Heights' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Wuthering Heights Chief Butler',
  'https://limbuscompany.wiki.gg/images/Wuthering_Heights_Chief_Butler_Outis_Full.png?2262bd=&format=original',
  'https://limbuscompany.wiki.gg/images/Wuthering_Heights_Chief_Butler_Outis_Full.png?2262bd=&format=original',
  'https://limbuscompany.wiki.gg/images/Wuthering_Heights_Chief_Butler_Outis_Full_Uptied.png?395c45=&format=original',
  1.5,   -- Blunt resistance
  1.0,   -- Slash resistance
  1.5,   -- Pierce resistance
  3,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Outis' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('W Corp.');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'W Corp.' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'W Corp. L3 Cleanup Captain',
  'https://limbuscompany.wiki.gg/images/W_Corp._L3_Cleanup_Captain_Outis_Full.png?cf0bb5=&format=original',
  'https://limbuscompany.wiki.gg/images/W_Corp._L3_Cleanup_Captain_Outis_Full.png?cf0bb5=&format=original',
  'https://limbuscompany.wiki.gg/images/W_Corp._L3_Cleanup_Captain_Outis_Full_Uptied.png?62a8bf=&format=original',
  1.0,   -- Blunt resistance
  0.5,   -- Slash resistance
  1.5,   -- Pierce resistance
  3,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Sinclair' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Dawn Office');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Dawn Office' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Dawn Office Fixer',
  'https://limbuscompany.wiki.gg/images/Dawn_Office_Fixer_Sinclair_Full.png?4a318d=&format=original',
  'https://limbuscompany.wiki.gg/images/Dawn_Office_Fixer_Sinclair_Full.png?4a318d=&format=original',
  'https://limbuscompany.wiki.gg/images/Dawn_Office_Fixer_Sinclair_Full_Uptied.png?71f4ac=&format=original',
  1.5,   -- Blunt resistance
  0.5,   -- Slash resistance
  1.0,   -- Pierce resistance
  3,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Ishmael' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Kurokumo Clan');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Kurokumo Clan' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Kurokumo Clan Captain',
  'https://limbuscompany.wiki.gg/images/Kurokumo_Clan_Captain_Ishmael_Full.png?760fc8=&format=original',
  'https://limbuscompany.wiki.gg/images/Kurokumo_Clan_Captain_Ishmael_Full.png?760fc8=&format=original',
  'https://limbuscompany.wiki.gg/images/Kurokumo_Clan_Captain_Ishmael_Full_Uptied.png?dc9796=&format=original',
  1.5,   -- Blunt resistance
  0.5,   -- Slash resistance
  1.0,   -- Pierce resistance
  4,     -- Speed min
  6      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Hong Lu' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Full-Stop Office');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Full-Stop Office' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Full-Stop Office Rep',
  'https://limbuscompany.wiki.gg/images/Full-Stop_Office_Rep_Hong_Lu_Full.png?a8118f=&format=original',
  'https://limbuscompany.wiki.gg/images/Full-Stop_Office_Rep_Hong_Lu_Full.png?a8118f=&format=original',
  'https://limbuscompany.wiki.gg/images/Full-Stop_Office_Rep_Hong_Lu_Full_Uptied.png?7cf182=&format=original',
  1.5,   -- Blunt resistance
  0.5,   -- Slash resistance
  1.0,   -- Pierce resistance
  3,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Faust' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('The One Who Grips');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'The One Who Grips' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'The One Who Grips',
  'https://limbuscompany.wiki.gg/images/The_One_Who_Grips_Faust_Full.png?42e907=&format=original',
  'https://limbuscompany.wiki.gg/images/The_One_Who_Grips_Faust_Full.png?42e907=&format=original',
  'https://limbuscompany.wiki.gg/images/The_One_Who_Grips_Faust_Full_Uptied.png?b505cf=&format=original',
  0.5,   -- Blunt resistance
  1.5,   -- Slash resistance
  1.0,   -- Pierce resistance
  4,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Faust' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Seven Association');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Seven Association' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Seven Assoc. South Section 4',
  'https://limbuscompany.wiki.gg/images/Seven_Assoc._South_Section_4_Faust_Full.png?71a402=&format=original',
  'https://limbuscompany.wiki.gg/images/Seven_Assoc._South_Section_4_Faust_Full.png?71a402=&format=original',
  'https://limbuscompany.wiki.gg/images/Seven_Assoc._South_Section_4_Faust_Full_Uptied.png?bc6c1f=&format=original',
  1.5,   -- Blunt resistance
  1.0,   -- Slash resistance
  0.5,   -- Pierce resistance
  4,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Gregor' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Night Awls');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Night Awls' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Night Awls Capitano',
  'https://limbuscompany.wiki.gg/images/Night_Awls_Capitano_Gregor_Full.png?7e7e52=&format=original',
  'https://limbuscompany.wiki.gg/images/Night_Awls_Capitano_Gregor_Full.png?7e7e52=&format=original',
  'https://limbuscompany.wiki.gg/images/Night_Awls_Capitano_Gregor_Full_Uptied.png?d3a7a4=&format=original',
  1.5,   -- Blunt resistance
  1.0,   -- Slash resistance
  0.5,   -- Pierce resistance
  3,     -- Speed min
  6      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Gregor' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Edgar Family');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Edgar Family' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Edgar Family Heir',
  'https://limbuscompany.wiki.gg/images/Edgar_Family_Heir_Gregor_Full.png?79528e=&format=original',
  'https://limbuscompany.wiki.gg/images/Edgar_Family_Heir_Gregor_Full.png?79528e=&format=original',
  'https://limbuscompany.wiki.gg/images/Edgar_Family_Heir_Gregor_Full_Uptied.png?fdbc92=&format=original',
  0.5,   -- Blunt resistance
  1.0,   -- Slash resistance
  1.5,   -- Pierce resistance
  3,     -- Speed min
  8      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Gregor' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Firefist Office');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Firefist Office' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Firefist Office Survivor',
  'https://limbuscompany.wiki.gg/images/Firefist_Office_Survivor_Gregor_Full.png?fa255d=&format=original',
  'https://limbuscompany.wiki.gg/images/Firefist_Office_Survivor_Gregor_Full.png?fa255d=&format=original',
  'https://limbuscompany.wiki.gg/images/Firefist_Office_Survivor_Gregor_Full_Uptied.png?ba58d8=&format=original',
  1.0,   -- Blunt resistance
  0.5,   -- Slash resistance
  1.5,   -- Pierce resistance
  4,     -- Speed min
  6      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Sinclair' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('The Thumb');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'The Thumb' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'The Thumb East Soldato II',
  'https://limbuscompany.wiki.gg/images/The_Thumb_East_Soldato_II_Sinclair_Full.png?4125fb=&format=original',
  'https://limbuscompany.wiki.gg/images/The_Thumb_East_Soldato_II_Sinclair_Full.png?4125fb=&format=original',
  'https://limbuscompany.wiki.gg/images/The_Thumb_East_Soldato_II_Sinclair_Full_Uptied.png?73d5bd=&format=original',
  1.0,   -- Blunt resistance
  1.5,   -- Slash resistance
  0.5,   -- Pierce resistance
  4,     -- Speed min
  6      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Ishmael' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Zwei Association');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Zwei Association' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Zwei Assoc. West Section 3',
  'https://limbuscompany.wiki.gg/images/Zwei_Assoc._West_Section_3_Ishmael_Full.png?8c264c=&format=original',
  'https://limbuscompany.wiki.gg/images/Zwei_Assoc._West_Section_3_Ishmael_Full.png?8c264c=&format=original',
  'https://limbuscompany.wiki.gg/images/Zwei_Assoc._West_Section_3_Ishmael_Full_Uptied.png?b771b5=&format=original',
  0.5,   -- Blunt resistance
  1.0,   -- Slash resistance
  1.5,   -- Pierce resistance
  4,     -- Speed min
  6      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Don Quixote' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('T Corp.');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'T Corp.' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'T Corp. Class 3 Collection Staff',
  'https://limbuscompany.wiki.gg/images/T_Corp._Class_3_Collection_Staff_Don_Quixote_Full.png?1c470c=&format=original',
  'https://limbuscompany.wiki.gg/images/T_Corp._Class_3_Collection_Staff_Don_Quixote_Full.png?1c470c=&format=original',
  'https://limbuscompany.wiki.gg/images/T_Corp._Class_3_Collection_Staff_Don_Quixote_Full_Uptied.png?4633f6=&format=original',
  0.5,   -- Blunt resistance
  1.0,   -- Slash resistance
  1.5,   -- Pierce resistance
  4,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;

START TRANSACTION;

SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Yi Sang' LIMIT 1);

INSERT IGNORE INTO `id_type` (`type_name`)
VALUES ('Effloresced E.G.O.');
SET @type_id = (SELECT type_id FROM `id_type` WHERE `type_name` = 'Effloresced E.G.O.' LIMIT 1);

INSERT INTO `identity` (
  `sinner_id`, `type_id`, `rarity`, `identity_name`,
  `pfp`, `img1`, `img2`,
  `blunt`, `slash`, `pierce`,
  `speed_min`, `speed_max`
) VALUES (
  @sinner_id, @type_id, 3,
  'Effloresced E.G.O::Spicebush',
  'https://limbuscompany.wiki.gg/images/Effloresced_E.G.O_Spicebush_Yi_Sang_Full.png?6c7ced=&format=original',
  'https://limbuscompany.wiki.gg/images/Effloresced_E.G.O_Spicebush_Yi_Sang_Full.png?6c7ced=&format=original',
  'https://limbuscompany.wiki.gg/images/Effloresced_E.G.O_Spicebush_Yi_Sang_Full_Uptied.png?ae82fa=&format=original',
  1.5,   -- Blunt resistance
  1.0,   -- Slash resistance
  0.5,   -- Pierce resistance
  3,     -- Speed min
  7      -- Speed max
);
SET @identity_id = LAST_INSERT_ID();

COMMIT;
