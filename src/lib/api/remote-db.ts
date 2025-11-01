// Remote Database API Service
// This file handles fetching data from your laptop's MySQL database

import { dbConfig } from '@/lib/database/config';
import { ApiResponse, EGO, Identity, Sinner, Team } from '@/types/database';
import mysql from 'mysql2/promise';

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

// Teams API
export const remoteTeamApi = {
  getAll: async (filters?: any): Promise<ApiResponse<Team[]>> => {
    try {
      let sql = 'SELECT * FROM teams WHERE 1=1';
      const params: any[] = [];
      let paramCount = 0;

      if (filters?.isPublic !== undefined) {
        sql += ` AND is_public = $${++paramCount}`;
        params.push(filters.isPublic);
      }
      if (filters?.userId) {
        sql += ` AND user_id = $${++paramCount}`;
        params.push(filters.userId);
      }
      if (filters?.search) {
        sql += ` AND (name ILIKE $${++paramCount} OR description ILIKE $${++paramCount})`;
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
      const teams = await queryDatabase<Team>('SELECT * FROM teams WHERE id = $1', [id]);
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
