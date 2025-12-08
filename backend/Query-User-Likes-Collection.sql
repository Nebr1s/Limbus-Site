-- Query all user likes (favorites)
-- This query retrieves all liked items (identities and EGOs) with user and item information
SELECT 
    ul.id AS like_id,
    ul.user_id,
    u.username,
    u.email,
    ul.identity_id,
    ul.egoskill_id,
    CASE 
        WHEN ul.identity_id IS NOT NULL THEN 'Identity'
        WHEN ul.egoskill_id IS NOT NULL THEN 'EGO'
    END AS item_type,
    CASE 
        WHEN ul.identity_id IS NOT NULL THEN i.identity_name
        WHEN ul.egoskill_id IS NOT NULL THEN e.skill_name
    END AS item_name,
    CASE 
        WHEN ul.identity_id IS NOT NULL THEN s.sinner_name
        WHEN ul.egoskill_id IS NOT NULL THEN s2.sinner_name
    END AS sinner_name,
    ul.created_at AS liked_at
FROM user_likes ul
INNER JOIN users u ON ul.user_id = u.id
LEFT JOIN identity i ON ul.identity_id = i.identity_id
LEFT JOIN sinners s ON i.sinner_id = s.sinner_id
LEFT JOIN egoskill e ON ul.egoskill_id = e.egoskill_id
LEFT JOIN sinners s2 ON e.sinner_id = s2.sinner_id
ORDER BY ul.created_at DESC;

-- Query all user collection items
-- This query retrieves all collection items (identities and EGOs) with ownership status
SELECT 
    uc.id AS collection_id,
    uc.user_id,
    u.username,
    u.email,
    uc.identity_id,
    uc.egoskill_id,
    uc.owned,
    CASE 
        WHEN uc.identity_id IS NOT NULL THEN 'Identity'
        WHEN uc.egoskill_id IS NOT NULL THEN 'EGO'
    END AS item_type,
    CASE 
        WHEN uc.identity_id IS NOT NULL THEN i.identity_name
        WHEN uc.egoskill_id IS NOT NULL THEN e.skill_name
    END AS item_name,
    CASE 
        WHEN uc.identity_id IS NOT NULL THEN s.sinner_name
        WHEN uc.egoskill_id IS NOT NULL THEN s2.sinner_name
    END AS sinner_name,
    uc.created_at,
    uc.updated_at
FROM user_collection uc
INNER JOIN users u ON uc.user_id = u.id
LEFT JOIN identity i ON uc.identity_id = i.identity_id
LEFT JOIN sinners s ON i.sinner_id = s.sinner_id
LEFT JOIN egoskill e ON uc.egoskill_id = e.egoskill_id
LEFT JOIN sinners s2 ON e.sinner_id = s2.sinner_id
ORDER BY uc.updated_at DESC;

-- Query user likes count per user
-- This query shows how many items each user has liked
SELECT 
    u.id AS user_id,
    u.username,
    u.email,
    COUNT(ul.id) AS total_likes,
    COUNT(CASE WHEN ul.identity_id IS NOT NULL THEN 1 END) AS identity_likes,
    COUNT(CASE WHEN ul.egoskill_id IS NOT NULL THEN 1 END) AS ego_likes,
    MAX(ul.created_at) AS latest_like
FROM users u
LEFT JOIN user_likes ul ON u.id = ul.user_id
GROUP BY u.id, u.username, u.email
ORDER BY total_likes DESC, u.username;

-- Query user collection statistics per user
-- This query shows collection statistics for each user
SELECT 
    u.id AS user_id,
    u.username,
    u.email,
    COUNT(uc.id) AS total_collection_items,
    COUNT(CASE WHEN uc.owned = TRUE THEN 1 END) AS owned_count,
    COUNT(CASE WHEN uc.owned = FALSE THEN 1 END) AS unowned_count,
    COUNT(CASE WHEN uc.identity_id IS NOT NULL THEN 1 END) AS identity_items,
    COUNT(CASE WHEN uc.egoskill_id IS NOT NULL THEN 1 END) AS ego_items,
    MAX(uc.updated_at) AS latest_collection_update
FROM users u
LEFT JOIN user_collection uc ON u.id = uc.user_id
GROUP BY u.id, u.username, u.email
ORDER BY total_collection_items DESC, u.username;

-- Query detailed user likes with full item information
-- This query provides comprehensive information about liked items
SELECT 
    ul.id AS like_id,
    ul.user_id,
    u.username,
    ul.identity_id,
    ul.egoskill_id,
    CASE 
        WHEN ul.identity_id IS NOT NULL THEN i.identity_name
        WHEN ul.egoskill_id IS NOT NULL THEN e.skill_name
    END AS item_name,
    CASE 
        WHEN ul.identity_id IS NOT NULL THEN s.sinner_name
        WHEN ul.egoskill_id IS NOT NULL THEN s2.sinner_name
    END AS sinner_name,
    CASE 
        WHEN ul.identity_id IS NOT NULL THEN i.rarity
        WHEN ul.egoskill_id IS NOT NULL THEN e.ego_class
    END AS rarity_or_class,
    ul.created_at AS liked_at
FROM user_likes ul
INNER JOIN users u ON ul.user_id = u.id
LEFT JOIN identity i ON ul.identity_id = i.identity_id
LEFT JOIN sinners s ON i.sinner_id = s.sinner_id
LEFT JOIN egoskill e ON ul.egoskill_id = e.egoskill_id
LEFT JOIN sinners s2 ON e.sinner_id = s2.sinner_id
ORDER BY u.username, ul.created_at DESC;

-- Query detailed user collection with full item information
-- This query provides comprehensive information about collection items
SELECT 
    uc.id AS collection_id,
    uc.user_id,
    u.username,
    uc.identity_id,
    uc.egoskill_id,
    uc.owned,
    CASE 
        WHEN uc.identity_id IS NOT NULL THEN i.identity_name
        WHEN uc.egoskill_id IS NOT NULL THEN e.skill_name
    END AS item_name,
    CASE 
        WHEN uc.identity_id IS NOT NULL THEN s.sinner_name
        WHEN uc.egoskill_id IS NOT NULL THEN s2.sinner_name
    END AS sinner_name,
    CASE 
        WHEN uc.identity_id IS NOT NULL THEN i.rarity
        WHEN uc.egoskill_id IS NOT NULL THEN e.ego_class
    END AS rarity_or_class,
    uc.created_at,
    uc.updated_at
FROM user_collection uc
INNER JOIN users u ON uc.user_id = u.id
LEFT JOIN identity i ON uc.identity_id = i.identity_id
LEFT JOIN sinners s ON i.sinner_id = s.sinner_id
LEFT JOIN egoskill e ON uc.egoskill_id = e.egoskill_id
LEFT JOIN sinners s2 ON e.sinner_id = s2.sinner_id
ORDER BY u.username, uc.owned DESC, uc.updated_at DESC;

