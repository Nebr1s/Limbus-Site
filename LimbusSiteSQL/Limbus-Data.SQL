-- Use a consistent charset/collation and engine
CREATE DATABASE IF NOT EXISTS limbus
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_0900_ai_ci;
USE limbus;

-- =========================
-- Sinner (for categorization)
-- =========================
CREATE TABLE `Sinner` (
  `SinnerID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `SinnerName` VARCHAR(100) NOT NULL,
  PRIMARY KEY (`SinnerID`),
  UNIQUE KEY `ux_sinner_name` (`SinnerName`)
) ENGINE=InnoDB COMMENT='Sinner table for categorization';

-- =========================
-- ID_Type (Identity typings)
-- =========================
CREATE TABLE `ID_Type` (
  `TypeID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `TypeName` VARCHAR(50) NOT NULL,
  PRIMARY KEY (`TypeID`),
  UNIQUE KEY `ux_type_name` (`TypeName`)
) ENGINE=InnoDB COMMENT='Holds Identity typings';

-- =========================
-- Identity (main)
-- =========================
CREATE TABLE `Identity` (
  `IdentityID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `SinnerID` INT UNSIGNED NOT NULL,
  `TypeID` INT UNSIGNED NOT NULL,
  `Rarity` TINYINT UNSIGNED NOT NULL,
  `IdentityName` VARCHAR(120) NOT NULL,
  `Blunt`  DECIMAL(2,1) NOT NULL,
  `Slash`  DECIMAL(2,1) NOT NULL,
  `Pierce` DECIMAL(2,1) NOT NULL,
  `Speed_Min` SMALLINT UNSIGNED NOT NULL,
  `Speed_Max` SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (`IdentityID`),
  KEY `ix_identity_sinner` (`SinnerID`),
  KEY `ix_identity_type` (`TypeID`),
  CONSTRAINT `fk_identity_sinner`
    FOREIGN KEY (`SinnerID`) REFERENCES `Sinner` (`SinnerID`)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `fk_identity_type`
    FOREIGN KEY (`TypeID`) REFERENCES `ID_Type` (`TypeID`)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `ck_identity_speed_range` CHECK (`Speed_Max` >= `Speed_Min`),
  CONSTRAINT `ck_identity_rarity_range` CHECK (`Rarity` BETWEEN 1 AND 3)
) ENGINE=InnoDB COMMENT='Identity main table with stats and images';

-- =========================
-- Skill (min 3 skills per Identity)
-- =========================
CREATE TABLE `Skill` (
  `SkillID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `IdentityID` INT UNSIGNED NOT NULL,
  `SkillName` VARCHAR(120) NOT NULL,
  `SkillNum` INT UNSIGNED NOT NULL,
  `SkillSub` INT NOT NULL, -- kept as-is (note in source was incomplete)
  `DamType` VARCHAR(20) NOT NULL, -- e.g., Blunt/Slash/Pierce (free-text; constrain later if desired)
  `SinAffinity` VARCHAR(20) NOT NULL,
  `AtkWeight` INT NOT NULL DEFAULT 1,
  `MinDam` DECIMAL(4,1) NOT NULL,
  `MaxDam` DECIMAL(6,1) NOT NULL,
  `Power` INT NOT NULL,
  `MaxPower` INT NOT NULL,
  PRIMARY KEY (`SkillID`),
  KEY `ix_skill_identity` (`IdentityID`),
  KEY `ix_skill_num` (`SkillNum`),
  CONSTRAINT `fk_skill_identity`
    FOREIGN KEY (`IdentityID`) REFERENCES `Identity` (`IdentityID`)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT `ck_skill_damage_range` CHECK (`MaxDam` >= `MinDam`),
  CONSTRAINT `ck_skill_power_range` CHECK (`MaxPower` >= `Power`)
) ENGINE=InnoDB COMMENT='Stores the skills for each Identity';

-- =========================
-- Coins (coin descriptions per skill)
-- =========================
CREATE TABLE `Coins` (
  `CoinID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `SkillID` INT UNSIGNED NOT NULL,
  `CoinNum` INT NOT NULL,
  `CoinDescription` VARCHAR(1000) NOT NULL,
  PRIMARY KEY (`CoinID`),
  KEY `ix_coins_skill` (`SkillID`),
  CONSTRAINT `fk_coins_skill`
    FOREIGN KEY (`SkillID`) REFERENCES `Skill` (`SkillID`)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='Stores coin descriptions for skills';

-- =========================
-- Status (status infliction per rotation)
-- =========================
CREATE TABLE `Status` (
  `StatusID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `StatusName` VARCHAR(60) NOT NULL,
  `Infliction` INT NOT NULL,
  `Count` INT NOT NULL,
  PRIMARY KEY (`StatusID`),
  UNIQUE KEY `ux_status_name` (`StatusName`)
) ENGINE=InnoDB COMMENT='For status infliction (per rotation)';

-- =========================
-- Special (unique statuses)
-- =========================
CREATE TABLE `Special` (
  `SpecialID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `SpecialName` VARCHAR(120) NOT NULL,
  PRIMARY KEY (`SpecialID`),
  UNIQUE KEY `ux_special_name` (`SpecialName`)
) ENGINE=InnoDB COMMENT='Unique/one-off statuses';

-- =========================
-- Passive (passives store)
-- (The source listed columns but not a table name; creating `Passive`.)
-- =========================
CREATE TABLE `Passive` (
  `PassiveID` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `PassName` VARCHAR(120) NOT NULL,
  `PassType` VARCHAR(10) NOT NULL, -- e.g., true / owned / res (free-text; constrain later if desired)
  `Cost` INT NOT NULL,
  `PassDescription` VARCHAR(2000) NOT NULL,
  PRIMARY KEY (`PassiveID`)
) ENGINE=InnoDB COMMENT='Stores passives (type noted as true/owned/res in source';

-- =========================================
-- INSERT TEMPLATE (wrap in a transaction)
-- =========================================
START TRANSACTION;

-- 1) Sinner
INSERT INTO `Sinner` (`SinnerName`)
VALUES ('SINNER_NAME_HERE');
SET @sinner_id = LAST_INSERT_ID();

-- 2) ID_Type
INSERT INTO `ID_Type` (`TypeName`)
VALUES ('TYPE_NAME_HERE');
SET @type_id = LAST_INSERT_ID();

-- 3) Identity (uses @sinner_id, @type_id)
INSERT INTO `Identity` (
  `SinnerID`, `TypeID`, `Rarity`, `IdentityName`,
  `Identity_Image1`, `Identity_Image2`,
  `Blunt`, `Slash`, `Pierce`,
  `Speed_Min`, `Speed_Max`
) VALUES (
  @sinner_id, @type_id, RARITY_1_TO_3,
  'IDENTITY_NAME_HERE',
  'https://example.com/image1.png',
  NULL,               -- or 'https://example.com/image2.png'
  BLUNT_#.#,          -- e.g. 1.0
  SLASH_#.#,          -- e.g. 0.5
  PIERCE_#.#,         -- e.g. 1.5
  SPEED_MIN_INT,      -- e.g. 3
  SPEED_MAX_INT       -- e.g. 7
);
SET @identity_id = LAST_INSERT_ID();

-- 4) Skill(s) for this Identity (at least 3 typically)
-- Repeat this block per skill (SkillNum 1..n)
INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'SKILL_NAME_HERE', 1, 0,
  'Blunt', 'Wrath', 1,
  10.0, 20.0, 3, 8
);
SET @skill1_id = LAST_INSERT_ID();

INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'ANOTHER_SKILL', 2, 0,
  'Slash', 'Lust', 1,
  7.0, 18.0, 2, 7
);
SET @skill2_id = LAST_INSERT_ID();

INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'THIRD_SKILL', 3, 0,
  'Pierce', 'Gluttony', 1,
  6.0, 16.0, 2, 6
);
SET @skill3_id = LAST_INSERT_ID();

-- 5) Coins for each Skill (repeat per coin/skill)
INSERT INTO `Coins` (`SkillID`, `CoinNum`, `CoinDescription`)
VALUES
(@skill1_id, 1, 'COIN_DESC_FOR_SKILL1_COIN1'),
(@skill1_id, 2, 'COIN_DESC_FOR_SKILL1_COIN2');

INSERT INTO `Coins` (`SkillID`, `CoinNum`, `CoinDescription`)
VALUES
(@skill2_id, 1, 'COIN_DESC_FOR_SKILL2_COIN1');

INSERT INTO `Coins` (`SkillID`, `CoinNum`, `CoinDescription`)
VALUES
(@skill3_id, 1, 'COIN_DESC_FOR_SKILL3_COIN1');

-- 6) Status (standalone; create once per unique name)
INSERT INTO `Status` (`StatusName`, `Infliction`, `Count`)
VALUES ('STATUS_NAME_HERE', 1, 1);

-- 7) Special (standalone; create once per unique name)
INSERT INTO `Special` (`SpecialName`)
VALUES ('SPECIAL_NAME_HERE');

-- 8) Passive (standalone; link later if you add a junction)
INSERT INTO `Passive` (`PassName`, `PassType`, `Cost`, `PassDescription`)
VALUES ('PASSIVE_NAME_HERE', 'true', 1, 'Describe the passive here.');

COMMIT;

-- =========================================
-- INSERT TEMPLATE (wrap in a transaction)
-- =========================================
START TRANSACTION;

-- 1) Sinner
INSERT INTO `Sinner` (`SinnerName`)
VALUES ('Yisang');
SET @sinner_id = LAST_INSERT_ID();

-- 2) ID_Type
INSERT INTO `ID_Type` (`TypeName`)
VALUES ('LCB'), ('Sinking');
SET @type_id = LAST_INSERT_ID();

-- 3) Identity (uses @sinner_id, @type_id)
INSERT INTO `Identity` (
  `SinnerID`, `TypeID`, `Rarity`, `IdentityName`,
  `Blunt`, `Slash`, `Pierce`,
  `Speed_Min`, `Speed_Max`
) VALUES (
  @sinner_id, @type_id, RARITY_1_TO_3,
  'LCB Sinner',
  1,          -- e.g. 1.0
  2,          -- e.g. 0.5
  0.5,         -- e.g. 1.5
  4,      -- e.g. 3
  8       -- e.g. 7
);
SET @identity_id = LAST_INSERT_ID();

-- 4) Skill(s) for this Identity (at least 3 typically)
-- Repeat this block per skill (SkillNum 1..n)
INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'Deflect', 1, 0,
  'Slash', 'Gloom', 1,
  11.3, 14.5, 11, 11
);
SET @skill1_id = LAST_INSERT_ID();

INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'End-stop Stab', 2, 0,
  'Pierce', 'Envy', 1,
  20.6, 24.7, 12, 12
);
SET @skill2_id = LAST_INSERT_ID();

INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'Enjamb', 3, 0,
  'Slash', 'Sloth', 1,
  30.9, 33.9, 12, 12
);
SET @skill3_id = LAST_INSERT_ID();

INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'Guard', 4, 0,
  'Guard', 'Gloom', 1,
  0, 0, 10, 10
);
-- 5) Coins for each Skill (repeat per coin/skill)
INSERT INTO `Coins` (`SkillID`, `CoinNum`, `CoinDescription`)
VALUES
(@skill1_id, 1, '[On Hit] Inflict 2 Sinking');

INSERT INTO `Coins` (`SkillID`, `CoinNum`, `CoinDescription`)
VALUES
(@skill2_id, 2, 'COIN_DESC_FOR_SKILL2_COIN1');

INSERT INTO `Coins` (`SkillID`, `CoinNum`, `CoinDescription`)
VALUES
(@skill3_id, 1, '[On Hit] Inflict 2 sinkingSinking'),
(@skill3_id, 2, '[On Hit] Inflict 1 sinkingSinking'),
(@skill3_id, 3, '[On Hit] If target’s SP is below 0, inflict 1 fragileFragile next turn.');

-- 6) Status (standalone; create once per unique name)
INSERT INTO `Status` (`StatusName`, `Infliction`, `Count`)
VALUES ('Sinking', 13, 2);

-- 8) Passive (standalone; link later if you add a junction)
INSERT INTO `Passive` (`PassName`, `PassType`, `Cost`, `PassDescription`)
VALUES ('Information Relay', 'Gloomres', 4, 'Apply 1 Damage up to 2 allies placed after this unit on the Dashboard.'),
('Information Neutralization', 'Gloomowned', 4, 'At the end of the turn, Heal 10 SP for 1 ally with the least SP if they lost SP.');

COMMIT;

START TRANSACTION;

-- 1) Sinner
INSERT INTO `Sinner` (`SinnerName`)
VALUES ('Faust');
SET @sinner_id = LAST_INSERT_ID();

-- 2) ID_Type
INSERT INTO `ID_Type` (`TypeName`)
VALUES ('LCB');
SET @type_id = LAST_INSERT_ID();

-- 3) Identity (uses @sinner_id, @type_id)
INSERT INTO `Identity` (
  `SinnerID`, `TypeID`, `Rarity`, `IdentityName`,
  `Blunt`, `Slash`, `Pierce`,
  `Speed_Min`, `Speed_Max`
) VALUES (
  @sinner_id, @type_id, RARITY_1_TO_3,
  'LCB Sinner',
  1,          -- e.g. 1.0
  2,          -- e.g. 0.5
  0.5,         -- e.g. 1.5
  2,      -- e.g. 3
  4       -- e.g. 7
);
SET @identity_id = LAST_INSERT_ID();

-- 4) Skill(s) for this Identity (at least 3 typically)
-- Repeat this block per skill (SkillNum 1..n)
INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'Downward Slash', 1, 0,
  'Blunt', 'Gloom', 1,
  10.6, 12, 11, 11
);
SET @skill1_id = LAST_INSERT_ID();

INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'Upward Slash', 2, 0,
  'Blunt', 'sloth', 1,
  21.6, 23.7, 13, 13
);
SET @skill2_id = LAST_INSERT_ID();

INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'Drilling Stab', 3, 0,
  'Pierce', 'Gluttony', 1,
  19.8, 21.8, 11, 11
);
SET @skill3_id = LAST_INSERT_ID();

INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'Evade', 4, 0,
  'Dodge', 'Gloom', 1,
  0, 0, 12, 12
);
-- 5) Coins for each Skill (repeat per coin/skill)
INSERT INTO `Coins` (`SkillID`, `CoinNum`, `CoinDescription`)
VALUES
(@skill1_id, 1, '[On Hit] Inflict 1 Paralyze');

INSERT INTO `Coins` (`SkillID`, `CoinNum`, `CoinDescription`)
VALUES
(@skill2_id, 2, '[On Hit] Inflict 3 Offense Level Down next turn');

INSERT INTO `Coins` (`SkillID`, `CoinNum`, `CoinDescription`)
VALUES
(@skill3_id, 1, '[Heads Hit] Inflict 1 Attack Power Down next turn'),
(@skill3_id, 2, '[On Hit] Inflict 1 Attack Power Down next turn');


-- 8) Passive (standalone; link later if you add a junction)
INSERT INTO `Passive` (`PassName`, `PassType`, `Cost`, `PassDescription`)
VALUES ('Analytical Eye', 'Prideres', 2, 'Deal +10% damage to units with negative status effects.'),
('Keen Observation', 'Prideowned', 3, '1 ally with the highest Max HP inflicts 2 Offense Level Down with attacks at a 25% chance.');

COMMIT;

START TRANSACTION;

-- 1) Sinner
INSERT INTO `Sinner` (`SinnerName`)
VALUES ('Don Quixote');
SET @sinner_id = LAST_INSERT_ID();

-- 2) ID_Type
INSERT INTO `ID_Type` (`TypeName`)
VALUES ('LCB'), ('Bleed');
SET @type_id = LAST_INSERT_ID();

-- 3) Identity (uses @sinner_id, @type_id)
INSERT INTO `Identity` (
  `SinnerID`, `TypeID`, `Rarity`, `IdentityName`,
  `Blunt`, `Slash`, `Pierce`,
  `Speed_Min`, `Speed_Max`
) VALUES (
  @sinner_id, @type_id, 1,
  'LCB Sinner',
  2,          -- e.g. 1.0
  1,          -- e.g. 0.5
  0.5,         -- e.g. 1.5
  3,      -- e.g. 3
  6       -- e.g. 7
);
SET @identity_id = LAST_INSERT_ID();

-- 4) Skill(s) for this Identity (at least 3 typically)
-- Repeat this block per skill (SkillNum 1..n)
INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'Joust', 1, 0,
  'Pierce', 'Lust', 1,
  12.1, 13.4, 11, 11
);
SET @skill1_id = LAST_INSERT_ID();

INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'Galloping Tilt', 2, 0,
  'Pierce', 'Envy', 1,
  19.7, 23.9, 16, 16
);
SET @skill2_id = LAST_INSERT_ID();

INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'For Justice!', 3, 0,
  'Pierce', 'Gluttony', 1,
  35.8, 60.7, 12, 18
);
SET @skill3_id = LAST_INSERT_ID();

INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'Evade', 4, 0,
  'Dodge', 'Lust', 1,
  0, 0, 12, 12
);
-- 5) Coins for each Skill (repeat per coin/skill)
INSERT INTO `Coins` (`SkillID`, `CoinNum`, `CoinDescription`)
VALUES
(@skill1_id, 0, '[Clash Win] Gain 2 Haste next turn');

INSERT INTO `Coins` (`SkillID`, `CoinNum`, `CoinDescription`)
VALUES
(@skill1_id, 0, '[Clash Win] Gain 2 Attack Power Up next turn'),
(@skill2_id, 1, '[Heads Hit] Inflict 2 Bleed');

INSERT INTO `Coins` (`SkillID`, `CoinNum`, `CoinDescription`)
VALUES
(@skill1_id, 0, 'At 10+ Speed, +2 Coin Power'),
(@skill3_id, 1, '[Heads Hit] Inflict 1 Bleed'),
(@skill3_id, 2, '[Heads Hit] Inflict 1 Bleed'),
(@skill3_id, 3, '[On Hit] Inflict +2 Bleed Count');

-- 6) Status (standalone; create once per unique name)
INSERT INTO `Status` (`StatusName`, `Infliction`, `Count`)
VALUES ('Bleed', 6, 2);

-- 8) Passive (standalone; link later if you add a junction)
INSERT INTO `Passive` (`PassName`, `PassType`, `Cost`, `PassDescription`)
VALUES ('Righteous Retribution', 'Lustres', 3, 'Skills deal +10% damage in a won clash.'),
('Support', 'Lustowned', 5, '1 ally with the most SP deals +10% Pierce damage.');

COMMIT;

-- 1) Sinner
INSERT INTO `Sinner` (`SinnerName`)
VALUES ('Ryoshu');
SET @sinner_id = LAST_INSERT_ID();

-- 2) ID_Type
INSERT INTO `ID_Type` (`TypeName`)
VALUES ('LCB'), ('Poise');
SET @type_id = LAST_INSERT_ID();

-- 3) Identity (uses @sinner_id, @type_id)
INSERT INTO `Identity` (
  `SinnerID`, `TypeID`, `Rarity`, `IdentityName`,
  `Blunt`, `Slash`, `Pierce`,
  `Speed_Min`, `Speed_Max`
) VALUES (
  @sinner_id, @type_id, 1,
  'LCB Sinner',
  2,          -- e.g. 1.0
  0.5,          -- e.g. 0.5
  1,         -- e.g. 1.5
  3,      -- e.g. 3
  6       -- e.g. 7
);
SET @identity_id = LAST_INSERT_ID();

-- 4) Skill(s) for this Identity (at least 3 typically)
-- Repeat this block per skill (SkillNum 1..n)
INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'Paint', 1, 0,
  'Slash', 'Gluttony', 1,
  12.2, 17.9, 11, 11
);
SET @skill1_id = LAST_INSERT_ID();

INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'Splatter', 2, 0,
  'Slash', 'Lust', 1,
  30.2, 46.5, 14, 14
);
SET @skill2_id = LAST_INSERT_ID();

INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'Brushstroke', 3, 0,
  'Slash', 'Pride', 1,
  44, 57.6, 14, 14
);
SET @skill3_id = LAST_INSERT_ID();

INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'Evade', 4, 0,
  'Dodge', 'Gluttony', 1,
  0, 0, 12, 12
);
-- 5) Coins for each Skill (repeat per coin/skill)
INSERT INTO `Coins` (`SkillID`, `CoinNum`, `CoinDescription`)
VALUES
(@skill1_id, 1, '[On Hit] Gain 2 Poise next turn');

INSERT INTO `Coins` (`SkillID`, `CoinNum`, `CoinDescription`)
VALUES
(@skill1_id, 1, 'If target previously took damage this turn, deal +30% damage'),
(@skill2_id, 2, 'If target previously took damage this turn, deal +30% damage');

INSERT INTO `Coins` (`SkillID`, `CoinNum`, `CoinDescription`)
VALUES
(@skill1_id, 0, '[Combat Start] Gain 2 Slash DMG Up'),
(@skill3_id, 2, '[On Hit] Gain 2 Poise next turn');

-- 6) Status (standalone; create once per unique name)
INSERT INTO `Status` (`StatusName`, `Infliction`, `Count`)
VALUES ('Poise', 8, 0);

-- 8) Passive (standalone; link later if you add a junction)
INSERT INTO `Passive` (`PassName`, `PassType`, `Cost`, `PassDescription`)
VALUES ('Indiscriminate Art', 'GluttonyRes', 3, 'Deal and take +25% damage.'),
('Hustle', 'Gluttonyowned', 3, '1 ally with the lowest Max HP deals and takes +20% damage.');

COMMIT;

-- 1) Sinner
INSERT INTO `Sinner` (`SinnerName`)
VALUES ('Meursault');
SET @sinner_id = LAST_INSERT_ID();

-- 2) ID_Type
INSERT INTO `ID_Type` (`TypeName`)
VALUES ('LCB'), ('Tremor');
SET @type_id = LAST_INSERT_ID();

-- 3) Identity (uses @sinner_id, @type_id)
INSERT INTO `Identity` (
  `SinnerID`, `TypeID`, `Rarity`, `IdentityName`,
  `Blunt`, `Slash`, `Pierce`,
  `Speed_Min`, `Speed_Max`
) VALUES (
  @sinner_id, @type_id, 1,
  'LCB Sinner',
  0.5,          -- e.g. 1.0
  2,          -- e.g. 0.5
  1,         -- e.g. 1.5
  2,      -- e.g. 3
  3       -- e.g. 7
);
SET @identity_id = LAST_INSERT_ID();

-- 4) Skill(s) for this Identity (at least 3 typically)
-- Repeat this block per skill (SkillNum 1..n)
INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'Un Deux', 1, 0,
  'Blunt', 'Sloth', 1,
  16.6, 16.6, 11, 11
);
SET @skill1_id = LAST_INSERT_ID();

INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'Nailing Fist', 2, 0,
  'Blunt', 'Pride', 1,
  13.8, 13.8, 15, 15
);
SET @skill2_id = LAST_INSERT_ID();

INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'Brushstroke', 3, 0,
  'Blunt', 'Gloom', 1,
  33.2, 33.2, 12, 12
);
SET @skill3_id = LAST_INSERT_ID();

INSERT INTO `Skill` (
  `IdentityID`, `SkillName`, `SkillNum`, `SkillSub`,
  `DamType`, `SinAffinity`, `AtkWeight`,
  `MinDam`, `MaxDam`, `Power`, `MaxPower`
) VALUES (
  @identity_id, 'Guard', 4, 0,
  'Guard', 'Sloth', 1,
  0, 0, 13, 13
);
-- 5) Coins for each Skill (repeat per coin/skill)
INSERT INTO `Coins` (`SkillID`, `CoinNum`, `CoinDescription`)
VALUES
(@skill1_id, 1, '[On Hit] Inflict 1 Tremor'),
(@skill1_id, 2, '[On Hit] Inflict 1 Tremor');

INSERT INTO `Coins` (`SkillID`, `CoinNum`, `CoinDescription`)
VALUES
(@skill1_id, 0, '[On Use] Gain 3 Defense Power Up next turn'),
(@skill2_id, 1, '[On Hit] Trigger Tremor Burst');

INSERT INTO `Coins` (`SkillID`, `CoinNum`, `CoinDescription`)
VALUES
(@skill1_id, 0, '[On Use] Gain 3 Protection next turn'),
(@skill3_id, 1, '[Heads Hit] Inflict 1 Tremor'),
(@skill3_id, 2, '[Heads Hit] Inflict 1 Tremor'),
(@skill3_id, 3, '[Heads Hit] Inflict 1 Tremor'),
(@skill3_id, 4, '[On Hit] Inflict +2 Tremor Count');

-- 6) Status (standalone; create once per unique name)
INSERT INTO `Status` (`StatusName`, `Infliction`, `Count`)
VALUES ('Tremor' 9, 2),('Tremor Burst' 0, 2);

-- 8) Passive (standalone; link later if you add a junction)
INSERT INTO `Passive` (`PassName`, `PassType`, `Cost`, `PassDescription`)
VALUES ('Staunchness', 'Slothowned', 2, 'At less than 50% HP, gain 1 Protection at the start of the combat phase'),
('Hustle', 'Slothowned', 3, '1 ally with the highest Max HP takes -10% damage from attack Skills.');

COMMIT;