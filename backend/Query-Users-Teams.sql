-- Query all users created
-- This query retrieves all users from the users table
SELECT 
    id,
    username,
    email,
    is_active,
    failed_login_attempts,
    last_login_at,
    last_failed_login_at,
    created_at,
    updated_at
FROM users
ORDER BY created_at DESC;

-- Query all teams created per user
-- This query shows all teams with their associated user information
SELECT 
    t.id AS team_id,
    t.name AS team_name,
    t.description,
    t.visibility,
    t.created_at AS team_created_at,
    t.updated_at AS team_updated_at,
    u.id AS user_id,
    u.username,
    u.email,
    -- Count how many identities are assigned in each team
    (
        (CASE WHEN t.yisang_id IS NOT NULL THEN 1 ELSE 0 END) +
        (CASE WHEN t.faust_id IS NOT NULL THEN 1 ELSE 0 END) +
        (CASE WHEN t.don_id IS NOT NULL THEN 1 ELSE 0 END) +
        (CASE WHEN t.ryoshu_id IS NOT NULL THEN 1 ELSE 0 END) +
        (CASE WHEN t.meursault_id IS NOT NULL THEN 1 ELSE 0 END) +
        (CASE WHEN t.hong_lu_id IS NOT NULL THEN 1 ELSE 0 END) +
        (CASE WHEN t.heathcliff_id IS NOT NULL THEN 1 ELSE 0 END) +
        (CASE WHEN t.ishmael_id IS NOT NULL THEN 1 ELSE 0 END) +
        (CASE WHEN t.rodion_id IS NOT NULL THEN 1 ELSE 0 END) +
        (CASE WHEN t.sinclair_id IS NOT NULL THEN 1 ELSE 0 END) +
        (CASE WHEN t.outis_id IS NOT NULL THEN 1 ELSE 0 END) +
        (CASE WHEN t.gregor_id IS NOT NULL THEN 1 ELSE 0 END)
    ) AS identities_assigned
FROM teams t
INNER JOIN users u ON t.user_id = u.id
ORDER BY u.username, t.created_at DESC;

-- Query teams count per user
-- This query shows how many teams each user has created
SELECT 
    u.id AS user_id,
    u.username,
    u.email,
    COUNT(t.id) AS total_teams,
    COUNT(CASE WHEN t.visibility = 'public' THEN 1 END) AS public_teams,
    COUNT(CASE WHEN t.visibility = 'private' THEN 1 END) AS private_teams,
    MAX(t.created_at) AS latest_team_created
FROM users u
LEFT JOIN teams t ON u.id = t.user_id
GROUP BY u.id, u.username, u.email
ORDER BY total_teams DESC, u.username;

-- Query detailed team information with identity names
-- This query shows teams with the actual identity names for each sinner
SELECT 
    t.id AS team_id,
    t.name AS team_name,
    u.username AS owner,
    t.visibility,
    -- Yi Sang
    yi.identity_name AS yisang_identity,
    -- Faust
    f.identity_name AS faust_identity,
    -- Don Quixote
    d.identity_name AS don_identity,
    -- Ryoshu
    r.identity_name AS ryoshu_identity,
    -- Meursault
    m.identity_name AS meursault_identity,
    -- Hong Lu
    hl.identity_name AS hong_lu_identity,
    -- Heathcliff
    h.identity_name AS heathcliff_identity,
    -- Ishmael
    i.identity_name AS ishmael_identity,
    -- Rodion
    ro.identity_name AS rodion_identity,
    -- Sinclair
    s.identity_name AS sinclair_identity,
    -- Outis
    o.identity_name AS outis_identity,
    -- Gregor
    g.identity_name AS gregor_identity,
    t.created_at,
    t.updated_at
FROM teams t
INNER JOIN users u ON t.user_id = u.id
LEFT JOIN identity yi ON t.yisang_id = yi.identity_id
LEFT JOIN identity f ON t.faust_id = f.identity_id
LEFT JOIN identity d ON t.don_id = d.identity_id
LEFT JOIN identity r ON t.ryoshu_id = r.identity_id
LEFT JOIN identity m ON t.meursault_id = m.identity_id
LEFT JOIN identity hl ON t.hong_lu_id = hl.identity_id
LEFT JOIN identity h ON t.heathcliff_id = h.identity_id
LEFT JOIN identity i ON t.ishmael_id = i.identity_id
LEFT JOIN identity ro ON t.rodion_id = ro.identity_id
LEFT JOIN identity s ON t.sinclair_id = s.identity_id
LEFT JOIN identity o ON t.outis_id = o.identity_id
LEFT JOIN identity g ON t.gregor_id = g.identity_id
ORDER BY t.created_at DESC;

