DROP TABLE IF EXISTS `ego`;

-- =========================
-- EGO (EGO identities - similar to identity table)
-- =========================
CREATE TABLE `ego` (
  `ego_id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `pfp` VARCHAR(255) DEFAULT NULL,
  `img1` VARCHAR(255) DEFAULT NULL,
  `img2` VARCHAR(255) DEFAULT NULL,
  `sinner_id` INT UNSIGNED NOT NULL,
  `rarity` TINYINT UNSIGNED NOT NULL,
  `ego_name` VARCHAR(120) NOT NULL,
  `risk_level` VARCHAR(50) DEFAULT NULL,
  PRIMARY KEY (`ego_id`),
  KEY `ix_ego_sinner` (`sinner_id`),
  CONSTRAINT `fk_ego_sinner`
    FOREIGN KEY (`sinner_id`) REFERENCES `sinners` (`sinner_id`)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT `ck_ego_rarity_range` CHECK (`rarity` BETWEEN 1 AND 3)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='Stores EGO identities with images';

-- =========================
-- EGO Data Inserts
-- =========================

START TRANSACTION;

-- Fluid Sac Faust
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Faust' LIMIT 1);

INSERT INTO `ego` (
  `sinner_id`, `rarity`, `ego_name`, `risk_level`,
  `pfp`, `img1`, `img2`
) VALUES (
  @sinner_id, 3, 'Fluid Sac', 'HE',
  'https://limbuscompany.wiki.gg/images/Fluid_Sac_Faust.png?7a4874=&format=original',
  'https://limbuscompany.wiki.gg/images/Fluid_Sac_Faust.png?7a4874=&format=original',
  'https://limbuscompany.wiki.gg/images/Corrosion_Fluid_Sac_Faust.png?6e783c=&format=original'
);
SET @ego_id = LAST_INSERT_ID();

-- Command: Meltdown Faust
INSERT INTO `ego` (
  `sinner_id`, `rarity`, `ego_name`, `risk_level`,
  `pfp`, `img1`, `img2`
) VALUES (
  @sinner_id, 3, 'Command: Meltdown', 'WAW',
  'https://limbuscompany.wiki.gg/images/Command_-_Meltdown_Faust.png?ca5771=&format=original',
  'https://limbuscompany.wiki.gg/images/Command_-_Meltdown_Faust.png?ca5771=&format=original',
  'https://limbuscompany.wiki.gg/images/Corrosion_Command_-_Meltdown_Faust.png?730560=&format=original'
);
SET @ego_id = LAST_INSERT_ID();

-- Everlasting Faust
INSERT INTO `ego` (
  `sinner_id`, `rarity`, `ego_name`, `risk_level`,
  `pfp`, `img1`, `img2`
) VALUES (
  @sinner_id, 3, 'Everlasting', 'WAW',
  'https://limbuscompany.wiki.gg/images/Everlasting_Faust.png?8baf69=&format=original',
  'https://limbuscompany.wiki.gg/images/Everlasting_Faust.png?8baf69=&format=original',
  'https://limbuscompany.wiki.gg/images/Corrosion_Everlasting_Faust.png?45f0b2=&format=original'
);
SET @ego_id = LAST_INSERT_ID();

-- In the Name of Love and Hate Don Quixote
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Don Quixote' LIMIT 1);

INSERT INTO `ego` (
  `sinner_id`, `rarity`, `ego_name`, `risk_level`,
  `pfp`, `img1`, `img2`
) VALUES (
  @sinner_id, 3, 'In the Name of Love and Hate', 'WAW',
  'https://limbuscompany.wiki.gg/images/In_the_Name_of_Love_and_Hate_Don_Quixote.png?8e02d0=&format=original',
  'https://limbuscompany.wiki.gg/images/In_the_Name_of_Love_and_Hate_Don_Quixote.png?8e02d0=&format=original',
  'https://limbuscompany.wiki.gg/images/Corrosion_In_the_Name_of_Love_and_Hate_Don_Quixote.png?117824=&format=original'
);
SET @ego_id = LAST_INSERT_ID();

-- Contempt, Awe Ryōshū
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Ryoshu' LIMIT 1);

INSERT INTO `ego` (
  `sinner_id`, `rarity`, `ego_name`, `risk_level`,
  `pfp`, `img1`, `img2`
) VALUES (
  @sinner_id, 3, 'Contempt, Awe', 'WAW',
  'https://limbuscompany.wiki.gg/images/Contempt%2C_Awe_Ryōshū.png?263ae7=&format=original',
  'https://limbuscompany.wiki.gg/images/Contempt%2C_Awe_Ryōshū.png?263ae7=&format=original',
  'https://limbuscompany.wiki.gg/images/Corrosion_Contempt%2C_Awe_Ryōshū.png?f0637a=&format=original'
);
SET @ego_id = LAST_INSERT_ID();

-- Tears of the Tarnished Blood (汚血泣淚) Hong Lu
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Hong Lu' LIMIT 1);

INSERT INTO `ego` (
  `sinner_id`, `rarity`, `ego_name`, `risk_level`,
  `pfp`, `img1`, `img2`
) VALUES (
  @sinner_id, 3, 'Tears of the Tarnished Blood', 'WAW',
  'https://limbuscompany.wiki.gg/images/Tears_of_the_Tarnished_Blood_汚血泣淚_Hong_Lu.png?8e4319=&format=original',
  'https://limbuscompany.wiki.gg/images/Tears_of_the_Tarnished_Blood_汚血泣淚_Hong_Lu.png?8e4319=&format=original',
  'https://limbuscompany.wiki.gg/images/Corrosion_Tears_of_the_Tarnished_Blood_汚血泣淚_Hong_Lu.png?b2d3b8=&format=original'
);
SET @ego_id = LAST_INSERT_ID();

-- To Remain Oneself (宁作吾) Hong Lu
INSERT INTO `ego` (
  `sinner_id`, `rarity`, `ego_name`, `risk_level`,
  `pfp`, `img1`, `img2`
) VALUES (
  @sinner_id, 3, 'To Remain Oneself', 'HE',
  'https://limbuscompany.wiki.gg/images/To_Remain_Oneself_宁作吾_Hong_Lu.png?3f655c=&format=original',
  'https://limbuscompany.wiki.gg/images/To_Remain_Oneself_宁作吾_Hong_Lu.png?3f655c=&format=original',
  'https://limbuscompany.wiki.gg/images/Corrosion_To_Remain_Oneself_宁作吾_Hong_Lu.png?e82e85=&format=original'
);
SET @ego_id = LAST_INSERT_ID();

-- Crushbound Past Meursault
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Meursault' LIMIT 1);

INSERT INTO `ego` (
  `sinner_id`, `rarity`, `ego_name`, `risk_level`,
  `pfp`, `img1`, `img2`
) VALUES (
  @sinner_id, 3, 'Crushbound Past', 'WAW',
  'https://limbuscompany.wiki.gg/images/Crushbound_Past_Meursault.png?6f6d6a=&format=original',
  'https://limbuscompany.wiki.gg/images/Crushbound_Past_Meursault.png?6f6d6a=&format=original',
  'https://limbuscompany.wiki.gg/images/Corrosion_Crushbound_Past_Meursault.png?e83dca=&format=original'
);
SET @ego_id = LAST_INSERT_ID();

-- Regret Meursault
INSERT INTO `ego` (
  `sinner_id`, `rarity`, `ego_name`, `risk_level`,
  `pfp`, `img1`, `img2`
) VALUES (
  @sinner_id, 3, 'Regret', 'TETH',
  'https://limbuscompany.wiki.gg/images/Regret_Meursault.png?f0c93c=&format=original',
  'https://limbuscompany.wiki.gg/images/Regret_Meursault.png?f0c93c=&format=original',
  'https://limbuscompany.wiki.gg/images/Corrosion_Regret_Meursault.png?ac5fbb=&format=original'
);
SET @ego_id = LAST_INSERT_ID();

COMMIT;

