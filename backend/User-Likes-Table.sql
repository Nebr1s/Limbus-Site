DROP TABLE IF EXISTS user_likes;

CREATE TABLE user_likes (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id BIGINT UNSIGNED NOT NULL,
    identity_id INT UNSIGNED NULL,
    egoskill_id INT UNSIGNED NULL,
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (id),

    -- Many-to-1 relation to users table
    CONSTRAINT fk_likes_user
        FOREIGN KEY (user_id) REFERENCES users(id)
        ON DELETE CASCADE,
    
    -- Foreign key to identity table
    CONSTRAINT fk_likes_identity
        FOREIGN KEY (identity_id) REFERENCES `identity`(`identity_id`)
        ON DELETE CASCADE,
    
    -- Foreign key to egoskill table
    CONSTRAINT fk_likes_egoskill
        FOREIGN KEY (egoskill_id) REFERENCES `egoskill`(`egoskill_id`)
        ON DELETE CASCADE,

    -- Ensure exactly one of identity_id or egoskill_id is set
    -- Note: CHECK constraints require MySQL 8.0.16+
    CONSTRAINT ck_likes_item_type 
        CHECK ((identity_id IS NOT NULL AND egoskill_id IS NULL) OR 
               (identity_id IS NULL AND egoskill_id IS NOT NULL)),

    -- Prevent duplicate likes (one like per user-item pair)
    UNIQUE KEY uq_user_likes_identity (user_id, identity_id),
    UNIQUE KEY uq_user_likes_egoskill (user_id, egoskill_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

DELIMITER $$

-- Before INSERT: set created_at
CREATE TRIGGER bi_user_likes
BEFORE INSERT ON user_likes
FOR EACH ROW
BEGIN
    SET NEW.created_at = NOW();
END$$

DELIMITER ;

