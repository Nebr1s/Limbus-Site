CREATE TABLE teams (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    name VARCHAR(100) NOT NULL,
    -- maybe add a char limit?
    description TEXT NULL,

    -- Visibility: private or public (may change to boolean later)
    visibility ENUM('private', 'public') NOT NULL DEFAULT 'private',

    -- sinner identity store
    YisangID  INT UNSIGNED NULL,
    FaustID  INT UNSIGNED NULL,
    DonID  INT UNSIGNED NULL,
    RyoshuID  INT UNSIGNED NULL,
    MeursaultID  INT UNSIGNED NULL,
    HongLuID  INT UNSIGNED NULL,
    HeathcliffID  INT UNSIGNED NULL,
    IshmaelID  INT UNSIGNED NULL,
    RodionID  INT UNSIGNED NULL,
    SinclarID  INT UNSIGNED NULL,
    OutisID  INT UNSIGNED NULL,
    GregorID  INT UNSIGNED NULL,
    -- Remove if unused
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    -- Many-to-1 relation to users table
    CONSTRAINT fk_teams_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE,

    -- FKs for each of the 12 item columns
    CONSTRAINT fk_teams_Identity
        FOREIGN KEY (YiSangID) REFERENCES `Identity`(`IdentityID`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_Identity
        FOREIGN KEY (FaustID) REFERENCES `Identity`(`IdentityID`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_Identity
        FOREIGN KEY (DonID) REFERENCES `Identity`(`IdentityID`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_Identity
        FOREIGN KEY (RyoshuID) REFERENCES `Identity`(`IdentityID`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_Identity
        FOREIGN KEY (MeursaultID) REFERENCES `Identity`(`IdentityID`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_Identity
        FOREIGN KEY (HongLuID) REFERENCES `Identity`(`IdentityID`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_Identity
        FOREIGN KEY (HeathcliffID) REFERENCES `Identity`(`IdentityID`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_Identity
        FOREIGN KEY (IshmaelID) REFERENCES `Identity`(`IdentityID`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_Identity
        FOREIGN KEY (RodionID) REFERENCES `Identity`(`IdentityID`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_Identity
        FOREIGN KEY (SinclarID) REFERENCES `Identity`(`IdentityID`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_Identity
        FOREIGN KEY (OutisID) REFERENCES `Identity`(`IdentityID`)
        ON DELETE SET NULL,
    CONSTRAINT fk_teams_Identity
        FOREIGN KEY (GregorID) REFERENCES `Identity`(`IdentityID`)
        ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Before INSERT: set created_at and updated_at
-- Add check in frontend to not display updated_at if the same as created_at
CREATE TRIGGER bi_teams
BEFORE INSERT ON limbus.teams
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
