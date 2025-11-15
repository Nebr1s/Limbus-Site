// Remote Database API Service
// This file handles fetching data from your laptop's MySQL database

import { dbConfig } from '@/lib/database/config';
import { ApiResponse, EGO, Identity, Sinner, Team } from '@/types/database';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

// Create database connection pool
const pool = mysql.createPool({
  host: dbConfig.host,
  port: dbConfig.port,
  database: dbConfig.database,
  user: dbConfig.username,
  password: dbConfig.password,
  ssl: dbConfig.ssl ? {} : undefined,
  connectionLimit: dbConfig.connectionLimit || 10,
});

// Generic database query function
async function queryDatabase<T>(sql: string, params: any[] = []): Promise<T[]> {
  const [rows] = await pool.execute(sql, params);
  return rows as T[];
}

// Sinners API
export const remoteSinnerApi = {
  getAll: async (): Promise<ApiResponse<Sinner[]>> => {
    try {
      const sinners = await queryDatabase<Sinner>('SELECT sinner_id as id, sinner_name as name FROM sinners ORDER BY sinner_name');
      return {
        data: sinners,
        success: true,
        message: 'Sinners retrieved successfully',
      };
    } catch (error) {
      return {
        data: [],
        success: false,
        error: error instanceof Error ? error.message : 'Failed to retrieve sinners',
      };
    }
  },

  getById: async (id: number): Promise<ApiResponse<Sinner>> => {
    try {
      const sinners = await queryDatabase<Sinner>('SELECT sinner_id as id, sinner_name as name FROM sinners WHERE sinner_id = ?', [id]);
      if (sinners.length === 0) {
        return {
          data: null as any,
          success: false,
          error: 'Sinner not found',
        };
      }
      return {
        data: sinners[0],
        success: true,
        message: 'Sinner retrieved successfully',
      };
    } catch (error) {
      return {
        data: null as any,
        success: false,
        error: error instanceof Error ? error.message : 'Failed to retrieve sinner',
      };
    }
  },
};

// Identities API
export const remoteIdentityApi = {
  getAll: async (filters?: any): Promise<ApiResponse<Identity[]>> => {
    try {
      let sql = `
        SELECT 
          i.identity_id as id,
          i.identity_name as name,
          i.sinner_id as sinnerId,
          s.sinner_name as sinnerName,
          i.rarity,
          i.health_base as hp,
          i.speed_min as speedMin,
          i.speed_max as speedMax,
          i.defense,
          i.slash,
          i.pierce,
          i.blunt,
          i.identity_image_url as imagePath,
          COALESCE(sk.skill_type, 'Slash') as typing,
          COALESCE(sk.skill_affinity, 'None') as specialty
        FROM identity i
        JOIN sinners s ON i.sinner_id = s.sinner_id
        LEFT JOIN skill sk ON i.identity_id = sk.identity_id AND sk.skill_num = 1
        WHERE 1=1
      `;
      const params: any[] = [];

      if (filters?.sinner) {
        sql += ` AND i.sinner_id = ?`;
        params.push(filters.sinner);
      }
      if (filters?.rarity) {
        sql += ` AND i.rarity = ?`;
        params.push(filters.rarity);
      }
      if (filters?.search) {
        sql += ` AND (i.identity_name LIKE ? OR s.sinner_name LIKE ?)`;
        params.push(`%${filters.search}%`, `%${filters.search}%`);
      }

      sql += ' ORDER BY i.identity_name';

      const identities = await queryDatabase<Identity>(sql, params);
      return {
        data: identities,
        success: true,
        message: 'Identities retrieved successfully',
      };
    } catch (error) {
      return {
        data: [],
        success: false,
        error: error instanceof Error ? error.message : 'Failed to retrieve identities',
      };
    }
  },

  getById: async (id: number): Promise<ApiResponse<Identity>> => {
    try {
      const identities = await queryDatabase<Identity>(`
        SELECT 
          i.identity_id as id,
          i.identity_name as name,
          i.sinner_id as sinnerId,
          s.sinner_name as sinnerName,
          i.rarity,
          i.health_base as hp,
          i.speed_min as speedMin,
          i.speed_max as speedMax,
          i.defense,
          i.slash,
          i.pierce,
          i.blunt,
          i.identity_image_url as imagePath,
          COALESCE(sk.skill_type, 'Slash') as typing,
          COALESCE(sk.skill_affinity, 'None') as specialty
        FROM identity i
        JOIN sinners s ON i.sinner_id = s.sinner_id
        LEFT JOIN skill sk ON i.identity_id = sk.identity_id AND sk.skill_num = 1
        WHERE i.identity_id = ?
      `, [id]);
      
      if (identities.length === 0) {
        return {
          data: null as any,
          success: false,
          error: 'Identity not found',
        };
      }
      return {
        data: identities[0],
        success: true,
        message: 'Identity retrieved successfully',
      };
    } catch (error) {
      return {
        data: null as any,
        success: false,
        error: error instanceof Error ? error.message : 'Failed to retrieve identity',
      };
    }
  },

  getSkills: async (id: number): Promise<ApiResponse<any[]>> => {
    try {
      const skills = await queryDatabase<any>(`
        SELECT 
          s.skill_id as id,
          s.skill_name as name,
          s.skill_type as typing,
          s.skill_affinity as specialty,
          s.skill_description as description,
          s.skill_num as skillNum,
          s.sp_cost as spCost,
          s.base_power as basePower,
          s.coin_power as coinPower,
          s.coins as coinCount,
          s.atkwgt as weight,
          s.skill_image_url as imagePath
        FROM skill s
        WHERE s.identity_id = ?
        ORDER BY s.skill_num, s.skill_subnum
      `, [id]);
      
      return {
        data: skills,
        success: true,
        message: 'Skills retrieved successfully',
      };
    } catch (error) {
      return {
        data: [],
        success: false,
        error: error instanceof Error ? error.message : 'Failed to retrieve skills',
      };
    }
  },
};

// EGOs API (using egoskill table)
export const remoteEgoApi = {
  getAll: async (filters?: any): Promise<ApiResponse<EGO[]>> => {
    try {
      let sql = `
        SELECT 
          e.egoskill_id as id,
          e.skill_name as name,
          e.sinner_id as sinnerId,
          s.sinner_name as sinnerName,
          e.ego_class as riskLevel,
          e.skill_type as typing,
          e.skill_affinity as specialty,
          e.sp_cost as sanityConsumption,
          e.base_power,
          e.coin_power,
          e.coins as coinCount,
          e.atkwgt as weight,
          e.skill_description as description,
          e.skill_image_url as imagePath,
          e.ego_corrosion as corrosion,
          e.negative,
          '00' as rarity
        FROM egoskill e
        JOIN sinners s ON e.sinner_id = s.sinner_id
        WHERE 1=1
      `;
      const params: any[] = [];

      if (filters?.sinner) {
        sql += ` AND e.sinner_id = ?`;
        params.push(filters.sinner);
      }
      if (filters?.search) {
        sql += ` AND (e.skill_name LIKE ? OR s.sinner_name LIKE ?)`;
        params.push(`%${filters.search}%`, `%${filters.search}%`);
      }

      sql += ' ORDER BY e.skill_name';

      const egos = await queryDatabase<EGO>(sql, params);
      return {
        data: egos,
        success: true,
        message: 'EGOs retrieved successfully',
      };
    } catch (error) {
      return {
        data: [],
        success: false,
        error: error instanceof Error ? error.message : 'Failed to retrieve EGOs',
      };
    }
  },

  getById: async (id: number): Promise<ApiResponse<EGO>> => {
    try {
      const egos = await queryDatabase<EGO>(`
        SELECT 
          e.egoskill_id as id,
          e.skill_name as name,
          e.sinner_id as sinnerId,
          s.sinner_name as sinnerName,
          e.ego_class as riskLevel,
          e.skill_type as typing,
          e.skill_affinity as specialty,
          e.sp_cost as sanityConsumption,
          e.base_power,
          e.coin_power,
          e.coins as coinCount,
          e.atkwgt as weight,
          e.skill_description as description,
          e.skill_image_url as imagePath,
          e.ego_corrosion as corrosion,
          e.negative,
          '00' as rarity
        FROM egoskill e
        JOIN sinners s ON e.sinner_id = s.sinner_id
        WHERE e.egoskill_id = ?
      `, [id]);
      
      if (egos.length === 0) {
        return {
          data: null as any,
          success: false,
          error: 'EGO not found',
        };
      }
      return {
        data: egos[0],
        success: true,
        message: 'EGO retrieved successfully',
      };
    } catch (error) {
      return {
        data: null as any,
        success: false,
        error: error instanceof Error ? error.message : 'Failed to retrieve EGO',
      };
    }
  },
};

// Users API
export const remoteUserApi = {
  create: async (userData: { username: string; email: string; password: string }): Promise<ApiResponse<any>> => {
    try {
      // Check if username or email already exists
      const [existingUsers] = await pool.execute(
        'SELECT id FROM users WHERE username = ? OR email = ?',
        [userData.username, userData.email]
      );
      
      if (Array.isArray(existingUsers) && existingUsers.length > 0) {
        return {
          data: null as any,
          success: false,
          error: 'Username or email already in use',
        };
      }

      // Hash password
      const passwordHash = await bcrypt.hash(userData.password, 10);

      // Insert user
      const [result] = await pool.execute(
        'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)',
        [userData.username, userData.email, passwordHash]
      ) as any[];

      // Get created user (without password)
      const [users] = await pool.execute(
        'SELECT id, username, email, is_active, created_at FROM users WHERE id = ?',
        [result.insertId]
      ) as any[];

      return {
        data: users[0],
        success: true,
        message: 'User created successfully',
      };
    } catch (error) {
      return {
        data: null as any,
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create user',
      };
    }
  },

  login: async (username: string, password: string): Promise<ApiResponse<any>> => {
    try {
      // Get user by username
      const [users] = await pool.execute(
        'SELECT id, username, email, password_hash, is_active, failed_login_attempts FROM users WHERE username = ?',
        [username]
      ) as any[];

      if (users.length === 0) {
        // Update failed login attempt
        return {
          data: null as any,
          success: false,
          error: 'Invalid username or password',
        };
      }

      const user = users[0];

      // Check if account is active
      if (!user.is_active) {
        return {
          data: null as any,
          success: false,
          error: 'Account is inactive',
        };
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password_hash);
      
      if (!isValidPassword) {
        // Update failed login attempts
        await pool.execute(
          'UPDATE users SET failed_login_attempts = failed_login_attempts + 1, last_failed_login_at = NOW() WHERE id = ?',
          [user.id]
        );
        return {
          data: null as any,
          success: false,
          error: 'Invalid username or password',
        };
      }

      // Reset failed login attempts and update last login
      await pool.execute(
        'UPDATE users SET failed_login_attempts = 0, last_login_at = NOW() WHERE id = ?',
        [user.id]
      );

      // Generate session token
      const sessionToken = crypto.randomBytes(32).toString('hex');

      // Store session (in a real app, you'd use Redis or a sessions table)
      // For now, we'll just return the token and store it in a cookie

      return {
        data: {
          user: {
            id: user.id,
            username: user.username,
            email: user.email,
          },
          sessionToken,
        },
        success: true,
        message: 'Login successful',
      };
    } catch (error) {
      return {
        data: null as any,
        success: false,
        error: error instanceof Error ? error.message : 'Failed to login',
      };
    }
  },

  getCurrentUser: async (sessionToken: string): Promise<ApiResponse<any>> => {
    // In a real app, you'd validate the session token from a sessions table
    // For now, we'll use a simple approach - decode user from token or use a sessions table
    // For simplicity, we'll just return an error and require re-login
    // In production, implement proper session management
    return {
      data: null as any,
      success: false,
      error: 'Session validation not implemented',
    };
  },
};

// Teams API
export const remoteTeamApi = {
  getAll: async (filters?: any): Promise<ApiResponse<Team[]>> => {
    try {
      let sql = 'SELECT * FROM teams WHERE 1=1';
      const params: any[] = [];

      if (filters?.visibility) {
        sql += ' AND visibility = ?';
        params.push(filters.visibility);
      }
      if (filters?.userId) {
        sql += ' AND user_id = ?';
        params.push(filters.userId);
      }
      if (filters?.search) {
        sql += ' AND (name LIKE ? OR description LIKE ?)';
        params.push(`%${filters.search}%`, `%${filters.search}%`);
      }

      sql += ' ORDER BY name';

      const teams = await queryDatabase<Team>(sql, params);
      return {
        data: teams,
        success: true,
        message: 'Teams retrieved successfully',
      };
    } catch (error) {
      return {
        data: [],
        success: false,
        error: error instanceof Error ? error.message : 'Failed to retrieve teams',
      };
    }
  },

  getById: async (id: number): Promise<ApiResponse<Team>> => {
    try {
      const teams = await queryDatabase<Team>('SELECT * FROM teams WHERE id = ?', [id]);
      if (teams.length === 0) {
        return {
          data: null as any,
          success: false,
          error: 'Team not found',
        };
      }
      return {
        data: teams[0],
        success: true,
        message: 'Team retrieved successfully',
      };
    } catch (error) {
      return {
        data: null as any,
        success: false,
        error: error instanceof Error ? error.message : 'Failed to retrieve team',
      };
    }
  },

  create: async (teamData: any): Promise<ApiResponse<Team>> => {
    try {
      const {
        user_id,
        name,
        description,
        visibility = 'private',
        yisang_id,
        faust_id,
        don_id,
        ryoshu_id,
        meursault_id,
        hong_lu_id,
        heathcliff_id,
        ishmael_id,
        rodion_id,
        sinclair_id,
        outis_id,
        gregor_id,
      } = teamData;

      const [result] = await pool.execute(
        `INSERT INTO teams (
          user_id, name, description, visibility,
          yisang_id, faust_id, don_id, ryoshu_id, meursault_id,
          hong_lu_id, heathcliff_id, ishmael_id, rodion_id,
          sinclair_id, outis_id, gregor_id
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          user_id,
          name,
          description || null,
          visibility,
          yisang_id || null,
          faust_id || null,
          don_id || null,
          ryoshu_id || null,
          meursault_id || null,
          hong_lu_id || null,
          heathcliff_id || null,
          ishmael_id || null,
          rodion_id || null,
          sinclair_id || null,
          outis_id || null,
          gregor_id || null,
        ]
      ) as any[];

      const [teams] = await pool.execute('SELECT * FROM teams WHERE id = ?', [result.insertId]) as any[];

      return {
        data: teams[0],
        success: true,
        message: 'Team created successfully',
      };
    } catch (error) {
      return {
        data: null as any,
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create team',
      };
    }
  },

  update: async (id: number, teamData: any): Promise<ApiResponse<Team>> => {
    try {
      const {
        name,
        description,
        visibility,
        yisang_id,
        faust_id,
        don_id,
        ryoshu_id,
        meursault_id,
        hong_lu_id,
        heathcliff_id,
        ishmael_id,
        rodion_id,
        sinclair_id,
        outis_id,
        gregor_id,
      } = teamData;

      await pool.execute(
        `UPDATE teams SET
          name = ?,
          description = ?,
          visibility = ?,
          yisang_id = ?,
          faust_id = ?,
          don_id = ?,
          ryoshu_id = ?,
          meursault_id = ?,
          hong_lu_id = ?,
          heathcliff_id = ?,
          ishmael_id = ?,
          rodion_id = ?,
          sinclair_id = ?,
          outis_id = ?,
          gregor_id = ?
        WHERE id = ?`,
        [
          name,
          description || null,
          visibility || 'private',
          yisang_id || null,
          faust_id || null,
          don_id || null,
          ryoshu_id || null,
          meursault_id || null,
          hong_lu_id || null,
          heathcliff_id || null,
          ishmael_id || null,
          rodion_id || null,
          sinclair_id || null,
          outis_id || null,
          gregor_id || null,
          id,
        ]
      );

      const [teams] = await pool.execute('SELECT * FROM teams WHERE id = ?', [id]) as any[];

      if (teams.length === 0) {
        return {
          data: null as any,
          success: false,
          error: 'Team not found',
        };
      }

      return {
        data: teams[0],
        success: true,
        message: 'Team updated successfully',
      };
    } catch (error) {
      return {
        data: null as any,
        success: false,
        error: error instanceof Error ? error.message : 'Failed to update team',
      };
    }
  },

  delete: async (id: number, userId: number): Promise<ApiResponse<void>> => {
    try {
      const [result] = await pool.execute('DELETE FROM teams WHERE id = ? AND user_id = ?', [id, userId]) as any[];

      if (result.affectedRows === 0) {
        return {
          data: null as any,
          success: false,
          error: 'Team not found or not owned by user',
        };
      }

      return {
        data: null as any,
        success: true,
        message: 'Team deleted successfully',
      };
    } catch (error) {
      return {
        data: null as any,
        success: false,
        error: error instanceof Error ? error.message : 'Failed to delete team',
      };
    }
  },
};

// Health check
export const checkRemoteDatabaseHealth = async (): Promise<boolean> => {
  try {
    await queryDatabase('SELECT 1');
    return true;
  } catch (error) {
    console.error('Remote database health check failed:', error);
    return false;
  }
};

// Close connection pool
export const closeRemoteDatabase = async (): Promise<void> => {
  await pool.end();
};
