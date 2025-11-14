// db.js
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'localhost',
  user: 'user',
  password: 'password',
  database: 'limbus',
});

module.exports = pool;

// controllers/userController.js
const pool = require('../db');
const bcrypt = require('bcryptjs');

// CREATE (INSERT) USER
// POST /api/users
async function createUser(req, res) {
  try {
    const { username, email, password, is_active } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'username, email and password are required' });
    }

    // Hash the password before storing
    const passwordHash = await bcrypt.hash(password, 10);

    const [result] = await pool.query(
      `
      INSERT INTO users (
        username,
        email,
        password_hash,
        is_active
      ) VALUES (?, ?, ?, ?)
      `,
      [
        username,
        email,
        passwordHash,
        is_active ?? 1, // default active
      ]
    );

    res.status(201).json({
      message: 'User created successfully',
      user_id: result.insertId,
    });
  } catch (err) {
    console.error(err);

    // Handle unique constraint errors for username/email
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Username or email already in use' });
    }

    res.status(500).json({ error: 'Failed to create user' });
  }
}

// UPDATE USER
// PUT /api/users/:id
async function updateUser(req, res) {
  try {
    const { id } = req.params;
    const {
      username,
      email,
      password, // optional: only update if provided
      is_active,
      failed_login_attempts,
      last_login_at,
      last_failed_login_at,
    } = req.body;

    if (!username || !email) {
      return res.status(400).json({ error: 'username and email are required' });
    }

    let sql = `
      UPDATE users
      SET
        username = ?,
        email = ?,
        is_active = ?,
        failed_login_attempts = ?,
        last_login_at = ?,
        last_failed_login_at = ?
    `;
    const params = [
      username,
      email,
      is_active ?? 1,
      failed_login_attempts ?? 0,
      last_login_at ?? null,
      last_failed_login_at ?? null,
    ];

    // If password is provided, update password_hash too
    if (password) {
      const passwordHash = await bcrypt.hash(password, 10);
      sql += `, password_hash = ?`;
      params.push(passwordHash);
    }

    sql += ` WHERE id = ?`;
    params.push(id);

    const [result] = await pool.query(sql, params);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User updated successfully' });
  } catch (err) {
    console.error(err);

    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Username or email already in use' });
    }

    res.status(500).json({ error: 'Failed to update user' });
  }
}

// DELETE USER
// DELETE /api/users/:id
async function deleteUser(req, res) {
  try {
    const { id } = req.params;

    const [result] = await pool.query(
      `DELETE FROM users WHERE id = ?`,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'User deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete user' });
  }
}

module.exports = {
  createUser,
  updateUser,
  deleteUser,
};
