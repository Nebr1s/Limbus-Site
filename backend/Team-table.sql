DROP TABLE IF EXISTS teams;

CREATE TABLE teams (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(100) NOT NULL,
    -- Maybe add a char limit?
    description TEXT NULL,

    -- Visibility: private or public (may change to boolean later)
    visibility ENUM('private', 'public') NOT NULL DEFAULT 'private',

    -- sinner identity store
    yisang_id  INT UNSIGNED NULL,
    faust_id  INT UNSIGNED NULL,
    don_id  INT UNSIGNED NULL,
    ryoshu_id  INT UNSIGNED NULL,
    meursault_id  INT UNSIGNED NULL,
    hong_lu_id  INT UNSIGNED NULL,
    heathcliff_id  INT UNSIGNED NULL,
    ishmael_id  INT UNSIGNED NULL,
    rodion_id  INT UNSIGNED NULL,
    sinclair_id  INT UNSIGNED NULL,
    outis_id  INT UNSIGNED NULL,
    gregor_id  INT UNSIGNED NULL,
    -- Remove if unused
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    -- Many-to-1 relation to users table
    CONSTRAINT fk_teams_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE,

    -- FKs for each of the 12 item columns (each with unique constraint name)
    CONSTRAINT fk_teams_yisang
        FOREIGN KEY (yisang_id) REFERENCES `identity`(`identity_id`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_faust
        FOREIGN KEY (faust_id) REFERENCES `identity`(`identity_id`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_don
        FOREIGN KEY (don_id) REFERENCES `identity`(`identity_id`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_ryoshu
        FOREIGN KEY (ryoshu_id) REFERENCES `identity`(`identity_id`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_meursault
        FOREIGN KEY (meursault_id) REFERENCES `identity`(`identity_id`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_hong_lu
        FOREIGN KEY (hong_lu_id) REFERENCES `identity`(`identity_id`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_heathcliff
        FOREIGN KEY (heathcliff_id) REFERENCES `identity`(`identity_id`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_ishmael
        FOREIGN KEY (ishmael_id) REFERENCES `identity`(`identity_id`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_rodion
        FOREIGN KEY (rodion_id) REFERENCES `identity`(`identity_id`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_sinclair
        FOREIGN KEY (sinclair_id) REFERENCES `identity`(`identity_id`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_outis
        FOREIGN KEY (outis_id) REFERENCES `identity`(`identity_id`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_gregor
        FOREIGN KEY (gregor_id) REFERENCES `identity`(`identity_id`)
        ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DELIMITER $$

-- Before INSERT: set created_at and updated_at
-- Add check in frontend to not display updated_at if the same as created_at
CREATE TRIGGER bi_teams
BEFORE INSERT ON teams
FOR EACH ROW
BEGIN
    SET NEW.created_at = NOW();
    SET NEW.updated_at = NOW();
END$$


-- Before UPDATE: refresh updated_at
CREATE TRIGGER bu_teams
BEFORE UPDATE ON teams
FOR EACH ROW
BEGIN
    SET NEW.updated_at = NOW();
END$$

DELIMITER ;

