-- ============================================
-- DELETE CHARACTERS (IDENTITIES) FROM DATABASE
-- ============================================
-- This script provides safe methods to delete identities from the database.
-- Due to CASCADE constraints, deleting an identity will automatically delete:
--   - All associated skills
--   - All associated coins (via skills)
--   - All associated status effects
--   - All associated passives
--   - All user likes for this identity
--   - All user collection entries for this identity
-- ============================================

USE LimbusTest;

-- ============================================
-- SAFETY: Preview what will be deleted
-- ============================================
-- Always run these queries first to see what will be deleted!

-- 1) Find all identities (to see what exists)
SELECT 
    i.identity_id,
    i.identity_name,
    s.sinner_name,
    i.rarity,
    COUNT(sk.skill_id) as skill_count,
    COUNT(DISTINCT ul.id) as likes_count,
    COUNT(DISTINCT uc.id) as collection_count
FROM `identity` i
JOIN `sinners` s ON i.sinner_id = s.sinner_id
LEFT JOIN `skill` sk ON i.identity_id = sk.identity_id
LEFT JOIN `user_likes` ul ON i.identity_id = ul.identity_id
LEFT JOIN `user_collection` uc ON i.identity_id = uc.identity_id
GROUP BY i.identity_id, i.identity_name, s.sinner_name, i.rarity
ORDER BY i.identity_id;

-- 2) Find duplicate identities (same name and sinner)
SELECT 
    i.identity_name,
    s.sinner_name,
    COUNT(*) as duplicate_count,
    GROUP_CONCAT(i.identity_id ORDER BY i.identity_id) as identity_ids
FROM `identity` i
JOIN `sinners` s ON i.sinner_id = s.sinner_id
GROUP BY i.identity_name, s.sinner_name
HAVING COUNT(*) > 1;

-- 3) Preview what will be deleted for a specific identity
-- Replace identityIdValue with the actual identity_id (or use IN for multiple: 13, 14, 15)

SELECT 
    'Identity' as item_type,
    i.identity_id as id,
    i.identity_name as name
FROM `identity` i
WHERE i.identity_id IN (42, 43, 44)

UNION ALL

SELECT 
    'Skill' as item_type,
    sk.skill_id as id,
    sk.skill_name as name
FROM `skill` sk
WHERE sk.identity_id IN (42, 43, 44)

UNION ALL

SELECT 
    'Status' as item_type,
    st.status_id as id,
    st.status_name as name
FROM `status` st
WHERE st.identity_id IN (42, 43, 44)

UNION ALL

SELECT 
    'Passive' as item_type,
    p.passive_id as id,
    p.pass_name as name
FROM `passive` p
WHERE p.identity_id IN (42, 43, 44)

UNION ALL

SELECT 
    'User Like' as item_type,
    ul.id as id,
    CONCAT('User ', ul.user_id) as name
FROM `user_likes` ul
WHERE ul.identity_id IN (42, 43, 44)

UNION ALL

SELECT 
    'User Collection' as item_type,
    uc.id as id,
    CONCAT('User ', uc.user_id, ' - ', IF(uc.owned, 'Owned', 'Unowned')) as name
FROM `user_collection` uc
WHERE uc.identity_id IN (42, 43, 44);

START TRANSACTION;

-- Preview what will be deleted
SELECT 
    i.identity_id,
    i.identity_name,
    s.sinner_name,
    i.rarity,
    COUNT(sk.skill_id) as skill_count
FROM `identity` i
JOIN `sinners` s ON i.sinner_id = s.sinner_id
LEFT JOIN `skill` sk ON i.identity_id = sk.identity_id
WHERE i.identity_id IN (42, 43, 44)
GROUP BY i.identity_id, i.identity_name, s.sinner_name, i.rarity;

-- Delete the identities
DELETE FROM `identity` 
WHERE identity_id IN (42, 43, 44);

-- Verify deletion (should return 0 rows)
SELECT 
    i.identity_id,
    i.identity_name,
    s.sinner_name
FROM `identity` i
JOIN `sinners` s ON i.sinner_id = s.sinner_id
WHERE i.identity_id IN (42, 43, 44);

-- If everything looks good, commit. Otherwise, rollback.
COMMIT;
-- ROLLBACK;  -- Use this if something went wrong

-- ============================================
-- NOTES:
-- ============================================
-- 1. Always use START TRANSACTION and COMMIT/ROLLBACK for safety
-- 2. Always run the preview queries first to see what will be deleted
-- 3. CASCADE constraints will automatically delete related records
-- 4. You cannot delete a sinner if identities still reference it (ON DELETE RESTRICT)
-- 5. To delete a sinner, you must delete all its identities first
-- 6. Always verify deletions before committing

