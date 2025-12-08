DROP TABLE IF EXISTS user_collection;

CREATE TABLE user_collection (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    identity_id INT UNSIGNED NULL,
    egoskill_id INT UNSIGNED NULL,
    owned BOOLEAN NOT NULL DEFAULT TRUE, -- TRUE = owned, FALSE = unowned/wishlist
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    -- Many-to-1 relation to users table
    CONSTRAINT fk_collection_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE,
    
    -- Foreign key to identity table
    CONSTRAINT fk_collection_identity
        FOREIGN KEY (identity_id) REFERENCES `identity`(`identity_id`)
        ON DELETE CASCADE,
    
    -- Foreign key to egoskill table
    CONSTRAINT fk_collection_egoskill
        FOREIGN KEY (egoskill_id) REFERENCES `egoskill`(`egoskill_id`)
        ON DELETE CASCADE,

    -- Ensure exactly one of identity_id or egoskill_id is set
    -- Note: CHECK constraints require MySQL 8.0.16+
    CONSTRAINT ck_collection_item_type 
        CHECK ((identity_id IS NOT NULL AND egoskill_id IS NULL) OR 
               (identity_id IS NULL AND egoskill_id IS NOT NULL)),

    -- Prevent duplicate entries (one record per user-item pair)
    UNIQUE KEY uq_user_collection_identity (user_id, identity_id),
    UNIQUE KEY uq_user_collection_egoskill (user_id, egoskill_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DELIMITER $$

-- Before INSERT: set created_at and updated_at
-- Add check in frontend to not display updated_at if the same as created_at
CREATE TRIGGER bi_user_collection
BEFORE INSERT ON user_collection
FOR EACH ROW
BEGIN
    SET NEW.created_at = NOW();
    SET NEW.updated_at = NOW();
END$$

-- Before UPDATE: refresh updated_at
CREATE TRIGGER bu_user_collection
BEFORE UPDATE ON user_collection
FOR EACH ROW
BEGIN
    SET NEW.updated_at = NOW();
END$$

DELIMITER ;

