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
  `Identity_Image1` VARCHAR(2048) NOT NULL,
  `Identity_Image2` VARCHAR(2048) NULL, -- Base IDs have one image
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
VALUES ('');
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
