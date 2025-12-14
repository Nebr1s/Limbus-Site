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

-- Dimension Shredder Yi Sang
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Yi Sang' LIMIT 1);

INSERT INTO `ego` (
  `sinner_id`, `rarity`, `ego_name`, `risk_level`,
  `pfp`, `img1`, `img2`
) VALUES (
  @sinner_id, 3, 'Dimension Shredder', 'HE',
  'https://limbuscompany.wiki.gg/images/Dimension_Shredder_Yi_Sang.png?e13554=&format=original',
  'https://limbuscompany.wiki.gg/images/Dimension_Shredder_Yi_Sang.png?e13554=&format=original',
  'https://limbuscompany.wiki.gg/images/Corrosion_Dimension_Shredder_Yi_Sang.png?88fb63=&format=original'
);
SET @ego_id = LAST_INSERT_ID();

-- Fell Bullet Yi Sang
INSERT INTO `ego` (
  `sinner_id`, `rarity`, `ego_name`, `risk_level`,
  `pfp`, `img1`, `img2`
) VALUES (
  @sinner_id, 3, 'Fell Bullet', 'HE',
  'https://limbuscompany.wiki.gg/images/Fell_Bullet_Yi_Sang.png?cf7193=&format=original',
  'https://limbuscompany.wiki.gg/images/Fell_Bullet_Yi_Sang.png?cf7193=&format=original',
  'https://limbuscompany.wiki.gg/images/Corrosion_Fell_Bullet_Yi_Sang.png?af0d80=&format=original'
);
SET @ego_id = LAST_INSERT_ID();

-- Asymmetrical Inertia Heathcliff
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Heathcliff' LIMIT 1);

INSERT INTO `ego` (
  `sinner_id`, `rarity`, `ego_name`, `risk_level`,
  `pfp`, `img1`, `img2`
) VALUES (
  @sinner_id, 3, 'Asymmetrical Inertia', 'HE',
  'https://limbuscompany.wiki.gg/images/Asymmetrical_Inertia_Heathcliff.png?be192e=&format=original',
  'https://limbuscompany.wiki.gg/images/Asymmetrical_Inertia_Heathcliff.png?be192e=&format=original',
  'https://limbuscompany.wiki.gg/images/Corrosion_Asymmetrical_Inertia_Heathcliff.png?33da70=&format=original'
);
SET @ego_id = LAST_INSERT_ID();

-- Ya Śūnyatā Tad Rūpam Heathcliff
INSERT INTO `ego` (
  `sinner_id`, `rarity`, `ego_name`, `risk_level`,
  `pfp`, `img1`, `img2`
) VALUES (
  @sinner_id, 3, 'Ya Śūnyatā Tad Rūpam', 'HE',
  'https://limbuscompany.wiki.gg/images/Ya_Śūnyatā_Tad_Rūpam_Heathcliff.png?f8e3e7=&format=original',
  'https://limbuscompany.wiki.gg/images/Ya_Śūnyatā_Tad_Rūpam_Heathcliff.png?f8e3e7=&format=original',
  'https://limbuscompany.wiki.gg/images/Corrosion_Ya_Śūnyatā_Tad_Rūpam_Heathcliff.png?135921=&format=original'
);
SET @ego_id = LAST_INSERT_ID();

-- Tidal Elegy Ishmael
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Ishmael' LIMIT 1);

INSERT INTO `ego` (
  `sinner_id`, `rarity`, `ego_name`, `risk_level`,
  `pfp`, `img1`, `img2`
) VALUES (
  @sinner_id, 3, 'Tidal Elegy', 'HE',
  'https://limbuscompany.wiki.gg/images/Tidal_Elegy_Ishmael.png?b9aa17=&format=original',
  'https://limbuscompany.wiki.gg/images/Tidal_Elegy_Ishmael.png?b9aa17=&format=original',
  'https://limbuscompany.wiki.gg/images/Corrosion_Tidal_Elegy_Ishmael.png?6b0c0c=&format=original'
);
SET @ego_id = LAST_INSERT_ID();

-- Rime Shank Rodion
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Rodion' LIMIT 1);

INSERT INTO `ego` (
  `sinner_id`, `rarity`, `ego_name`, `risk_level`,
  `pfp`, `img1`, `img2`
) VALUES (
  @sinner_id, 3, 'Rime Shank', 'TETH',
  'https://limbuscompany.wiki.gg/images/Rime_Shank_Rodion.png?893c35=&format=original',
  'https://limbuscompany.wiki.gg/images/Rime_Shank_Rodion.png?893c35=&format=original',
  'https://limbuscompany.wiki.gg/images/Corrosion_Rime_Shank_Rodion.png?78c64f=&format=original'
);
SET @ego_id = LAST_INSERT_ID();

-- Cavernous Wailing Sinclair
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Sinclair' LIMIT 1);

INSERT INTO `ego` (
  `sinner_id`, `rarity`, `ego_name`, `risk_level`,
  `pfp`, `img1`, `img2`
) VALUES (
  @sinner_id, 3, 'Cavernous Wailing', 'ZAYIN',
  'https://limbuscompany.wiki.gg/images/Cavernous_Wailing_Sinclair.png?9d1dc9=&format=original',
  'https://limbuscompany.wiki.gg/images/Cavernous_Wailing_Sinclair.png?9d1dc9=&format=original',
  'https://limbuscompany.wiki.gg/images/Corrosion_Cavernous_Wailing_Sinclair.png?dff816=&format=original'
);
SET @ego_id = LAST_INSERT_ID();

-- Magic Bullet Outis
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Outis' LIMIT 1);

INSERT INTO `ego` (
  `sinner_id`, `rarity`, `ego_name`, `risk_level`,
  `pfp`, `img1`, `img2`
) VALUES (
  @sinner_id, 3, 'Magic Bullet', 'HE',
  'https://limbuscompany.wiki.gg/images/Magic_Bullet_Outis.png?25f443=&format=original',
  'https://limbuscompany.wiki.gg/images/Magic_Bullet_Outis.png?25f443=&format=original',
  'https://limbuscompany.wiki.gg/images/Corrosion_Magic_Bullet_Outis.png?fbce60=&format=original'
);
SET @ego_id = LAST_INSERT_ID();

-- Unbrilliant Glory Gregor
SET @sinner_id = (SELECT sinner_id FROM `sinners` WHERE `sinner_name` = 'Gregor' LIMIT 1);

INSERT INTO `ego` (
  `sinner_id`, `rarity`, `ego_name`, `risk_level`,
  `pfp`, `img1`, `img2`
) VALUES (
  @sinner_id, 3, 'Unbrilliant Glory', 'WAW',
  'https://limbuscompany.wiki.gg/images/Unbrilliant_Glory_Gregor.png?387bba=&format=original',
  'https://limbuscompany.wiki.gg/images/Unbrilliant_Glory_Gregor.png?387bba=&format=original',
  'https://limbuscompany.wiki.gg/images/Corrosion_Unbrilliant_Glory_Gregor.png?ffdd8e=&format=original'
);
SET @ego_id = LAST_INSERT_ID();

-- Solemn Lament Gregor
INSERT INTO `ego` (
  `sinner_id`, `rarity`, `ego_name`, `risk_level`,
  `pfp`, `img1`, `img2`
) VALUES (
  @sinner_id, 3, 'Solemn Lament', 'HE',
  'https://limbuscompany.wiki.gg/images/Solemn_Lament_Gregor.png?70ce28=&format=original',
  'https://limbuscompany.wiki.gg/images/Solemn_Lament_Gregor.png?70ce28=&format=original',
  'https://limbuscompany.wiki.gg/images/Corrosion_Solemn_Lament_Gregor.png?96af23=&format=original'
);
SET @ego_id = LAST_INSERT_ID();

COMMIT;

