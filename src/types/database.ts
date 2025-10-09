// Database Types for Limbus Company Website
// These interfaces define the structure of all data that will be stored in the database

export interface BaseEntity {
  id: number;
  createdAt?: Date;
  updatedAt?: Date;
}

// Core Character Data
export interface Sinner extends BaseEntity {
  name: string;
  description?: string;
  lore?: string;
  imagePath?: string;
}

// Identity (ID) Data
export interface Identity extends BaseEntity {
  name: string;
  sinnerId: number;
  sinner?: Sinner;
  rarity: Rarity;
  typing: DamageType;
  specialty: Specialty;
  level: number;
  hp: number;
  sanity: number;
  speed: string; // e.g., "4-7"
  defense: number;
  resistances: Resistances;
  art: string; // emoji or art reference
  imagePath?: string;
  description?: string;
  lore?: string;
}

// EGO Data
export interface EGO extends BaseEntity {
  name: string;
  sinnerId: number;
  sinner?: Sinner;
  riskLevel: RiskLevel;
  rarity: Rarity;
  typing: DamageType;
  specialty: Specialty;
  basePower: number;
  coinPower: number;
  weight: number;
  coinCount: number;
  effects: string[];
  sanityConsumption: number;
  resources: EgoResources;
  passives: EgoPassive[];
  corrosion: string;
  imagePath?: string;
  description?: string;
  lore?: string;
}

// Skill Data
export interface Skill extends BaseEntity {
  name: string;
  identityId?: number;
  egoId?: number;
  identity?: Identity;
  ego?: EGO;
  basePower: number;
  coinPower: number;
  weight: number;
  typing: DamageType;
  power: number;
  coinCount: number;
  effects: string[];
  icon: string; // emoji or icon reference
  skillType: SkillType;
}

// Passive Data
export interface Passive extends BaseEntity {
  name: string;
  identityId?: number;
  egoId?: number;
  identity?: Identity;
  ego?: EGO;
  effects: string[];
  passiveType: PassiveType;
}

// Team Data
export interface Team extends BaseEntity {
  name: string;
  description?: string;
  characterIds: number[];
  characters?: Identity[];
  isPublic: boolean;
  userId?: string; // for user-specific teams
}

// User Data (for future user accounts)
export interface User extends BaseEntity {
  username: string;
  email: string;
  displayName?: string;
  avatar?: string;
  teams?: Team[];
}

// Enums and Type Definitions
export type Rarity = "0" | "00" | "000";
export type DamageType = "Slash" | "Pierce" | "Blunt" | "Defense";
export type Specialty = "Tremor" | "Sinking" | "Bleed" | "Burn" | "Paralyze" | "Poise" | "Charge" | "Count" | "Rupture";
export type RiskLevel = "ZAYIN" | "TETH" | "HE" | "WAW" | "ALEPH";
export type SkillType = "Active" | "Defense" | "EGO";
export type PassiveType = "Identity" | "EGO";

export interface Resistances {
  slash: string;
  blunt: string;
  pierce: string;
}

export interface EgoResources {
  wrath: number;
  lust: number;
  sloth: number;
  gluttony: number;
  gloom: number;
  pride: number;
  envy: number;
}

export interface EgoPassive {
  name: string;
  effects: string[];
}

// Database Query Types
export interface CharacterFilters {
  sinner?: string;
  rarity?: Rarity;
  typing?: DamageType;
  specialty?: Specialty;
  type?: "ID" | "EGO";
  search?: string;
}

export interface TeamFilters {
  isPublic?: boolean;
  userId?: string;
  search?: string;
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Database Configuration
export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  username: string;
  password: string;
  ssl?: boolean;
  connectionLimit?: number;
}

// Migration and Seeding
export interface Migration {
  id: string;
  name: string;
  up: string;
  down: string;
  executedAt?: Date;
}

export interface SeedData {
  sinners: Sinner[];
  identities: Identity[];
  egos: EGO[];
  skills: Skill[];
  passives: Passive[];
}
