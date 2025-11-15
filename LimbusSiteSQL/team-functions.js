// db.js
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'localhost',
  user: 'user',
  password: 'password',
  database: 'limbus',
});

module.exports = pool;

// controllers/teamController.js
const pool = require('../db');

// CREATE (INSERT)
async function createTeam(req, res) {
  try {
    const {
      user_id,
      name,
      description,
      visibility,        // 'private' or 'public'
      YisangID,
      FaustID,
      DonID,
      RyoshuID,
      MeursaultID,
      HongLuID,
      HeathcliffID,
      IshmaelID,
      RodionID,
      SinclarID,
      OutisID,
      GregorID,
    } = req.body;

    // In a real app, you'd usually take user_id from auth, not the body.

    const [result] = await pool.query(
      `
      INSERT INTO teams (
        user_id, name, description, visibility,
        YisangID, FaustID, DonID, RyoshuID, MeursaultID,
        HongLuID, HeathcliffID, IshmaelID, RodionID,
        SinclarID, OutisID, GregorID
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        user_id,
        name,
        description ?? null,
        visibility ?? 'private',
        YisangID ?? null,
        FaustID ?? null,
        DonID ?? null,
        RyoshuID ?? null,
        MeursaultID ?? null,
        HongLuID ?? null,
        HeathcliffID ?? null,
        IshmaelID ?? null,
        RodionID ?? null,
        SinclarID ?? null,
        OutisID ?? null,
        GregorID ?? null,
      ]
    );

    res.status(201).json({
      message: 'Team created successfully',
      team_id: result.insertId,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create team' });
  }
}

// UPDATE
async function updateTeam(req, res) {
  try {
    const { id } = req.params;

    const {
      user_id, // again, ideally from auth
      name,
      description,
      visibility,
      YisangID,
      FaustID,
      DonID,
      RyoshuID,
      MeursaultID,
      HongLuID,
      HeathcliffID,
      IshmaelID,
      RodionID,
      SinclarID,
      OutisID,
      GregorID,
    } = req.body;

    const [result] = await pool.query(
      `
      UPDATE teams
      SET
        name = ?,
        description = ?,
        visibility = ?,
        YisangID = ?,
        FaustID = ?,
        DonID = ?,
        RyoshuID = ?,
        MeursaultID = ?,
        HongLuID = ?,
        HeathcliffID = ?,
        IshmaelID = ?,
        RodionID = ?,
        SinclarID = ?,
        OutisID = ?,
        GregorID = ?
      WHERE id = ? AND user_id = ?
      `,
      [
        name,
        description ?? null,
        visibility ?? 'private',
        YisangID ?? null,
        FaustID ?? null,
        DonID ?? null,
        RyoshuID ?? null,
        MeursaultID ?? null,
        HongLuID ?? null,
        HeathcliffID ?? null,
        IshmaelID ?? null,
        RodionID ?? null,
        SinclarID ?? null,
        OutisID ?? null,
        GregorID ?? null,
        id,
        user_id,
      ]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Team not found or not owned by user' });
    }

    res.json({ message: 'Team updated successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update team' });
  }
}

// DELETE
async function deleteTeam(req, res) {
  try {
    const { id } = req.params;
    const { user_id } = req.body; // or from auth

    const [result] = await pool.query(
      `DELETE FROM teams WHERE id = ? AND user_id = ?`,
      [id, user_id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Team not found or not owned by user' });
    }

    res.json({ message: 'Team deleted successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete team' });
  }
}

module.exports = {
  createTeam,
  updateTeam,
  deleteTeam,
};
