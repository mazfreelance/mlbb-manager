import fs from "node:fs";
import path from "node:path";
import BetterSqlite3 from "better-sqlite3";
import type { LeagueSeason, LeagueSeasonStatus } from "../../shared/api";
import { applySchema } from "./schema";
import {
  backfillHeroImages,
  ensureWorldSeeded,
  migrateLegacyHeroCatalog,
  seedWorld
} from "./seed";

export interface CareerSaveRecord {
  id: number;
  saveName: string;
  clubName: string;
  currentSeason: string;
  currentWeek: number;
  createdAt: string;
  updatedAt: string;
  dbPath: string;
}

export interface AppSettings {
  compactMode: boolean;
  autoSave: boolean;
  managerName: string;
}

let activeDb: BetterSqlite3.Database | null = null;
let activeDbPath = "";
let metadataDb: BetterSqlite3.Database | null = null;
let appRootDir = "";
let savesDir = "";

function ensureDirExists(directoryPath: string) {
  if (!fs.existsSync(directoryPath)) {
    fs.mkdirSync(directoryPath, { recursive: true });
  }
}

function isBusyFsError(error: unknown) {
  if (!error || typeof error !== "object") return false;
  const code = (error as { code?: string }).code;
  return code === "EBUSY" || code === "EPERM";
}

function sleepMs(ms: number) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

function unlinkWithRetries(filePath: string, retries = 5, delayMs = 80) {
  if (!fs.existsSync(filePath)) return;
  let lastError: unknown;
  for (let i = 0; i < retries; i += 1) {
    try {
      fs.unlinkSync(filePath);
      return;
    } catch (error) {
      lastError = error;
      if (!isBusyFsError(error)) {
        throw error;
      }
      sleepMs(delayMs * (i + 1));
    }
  }
  throw lastError;
}

function getMetadataDb() {
  if (!metadataDb) {
    throw new Error("Metadata database not initialized.");
  }
  return metadataDb;
}

function applyMetadataSchema(db: BetterSqlite3.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS career_saves (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      saveName TEXT NOT NULL,
      clubName TEXT NOT NULL,
      currentSeason TEXT NOT NULL,
      currentWeek INTEGER NOT NULL,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL,
      dbPath TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
}

function ensureDefaultSettings() {
  const db = getMetadataDb();
  const insert = db.prepare(
    "INSERT OR IGNORE INTO app_settings (key, value) VALUES (?, ?)"
  );
  insert.run("compactMode", "0");
  insert.run("autoSave", "1");
  insert.run("managerName", "Manager");
}

function createCareerDatabase(dbFilePath: string, input: {
  clubName: string;
  startingTeamId: number;
}) {
  const db = new BetterSqlite3(dbFilePath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  applySchema(db);
  seedWorld(db, { forceReset: true });

  const teamExists = db
    .prepare("SELECT id FROM teams WHERE id = ?")
    .get(input.startingTeamId) as { id: number } | undefined;

  // Keep user team id = 1 for simplicity, but allow choosing a starting team profile.
  if (teamExists && input.startingTeamId !== 1) {
    const selected = db
      .prepare("SELECT name, region, reputation, budget, morale FROM teams WHERE id = ?")
      .get(input.startingTeamId) as
      | { name: string; region: string; reputation: number; budget: number; morale: number }
      | undefined;

    if (selected) {
      db.prepare(
        `
        UPDATE teams
        SET name = ?, region = ?, reputation = ?, budget = ?, morale = ?
        WHERE id = 1
      `
      ).run(selected.name, selected.region, selected.reputation, selected.budget, selected.morale);

      db.prepare("UPDATE players SET teamId = NULL WHERE teamId = 1").run();
      db.prepare("UPDATE players SET teamId = 1 WHERE teamId = ?").run(input.startingTeamId);
    }
  }

  db.prepare("UPDATE teams SET name = ? WHERE id = 1").run(input.clubName);
  db.close();
}

function openCareerDatabase(dbFilePath: string) {
  const db = new BetterSqlite3(dbFilePath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  applySchema(db);
  migrateLegacyHeroCatalog(db);
  backfillHeroImages(db);
  return db;
}

function readCareerState(db: BetterSqlite3.Database) {
  const gameState = db
    .prepare("SELECT currentSeason, currentWeek FROM game_state WHERE id = 1")
    .get() as { currentSeason: string; currentWeek: number } | undefined;
  const team = db
    .prepare("SELECT name FROM teams WHERE id = 1")
    .get() as { name: string } | undefined;

  return {
    currentSeason: gameState?.currentSeason ?? "Season 1 - 2026",
    currentWeek: gameState?.currentWeek ?? 1,
    clubName: team?.name ?? "Mythical Phoenix"
  };
}

function toAbsoluteDbPath(dbPathValue: string) {
  if (path.isAbsolute(dbPathValue)) return dbPathValue;
  return path.join(savesDir, dbPathValue);
}

export function initializeDatabase(userDataPath: string) {
  if (metadataDb) return metadataDb;

  appRootDir = path.join(userDataPath, "MythicalManager");
  savesDir = path.join(appRootDir, "saves");
  ensureDirExists(appRootDir);
  ensureDirExists(savesDir);

  metadataDb = new BetterSqlite3(path.join(appRootDir, "meta.db"));
  metadataDb.pragma("journal_mode = WAL");
  metadataDb.pragma("foreign_keys = ON");
  applyMetadataSchema(metadataDb);
  ensureDefaultSettings();

  return metadataDb;
}

export function getDb() {
  if (!activeDb) {
    throw new Error("No active career loaded.");
  }
  return activeDb;
}

export function getDbPath() {
  return activeDbPath;
}

export function getCareerSaves(): CareerSaveRecord[] {
  const db = getMetadataDb();
  const rows = db
    .prepare(
      `
      SELECT id, saveName, clubName, currentSeason, currentWeek, createdAt, updatedAt, dbPath
      FROM career_saves
      ORDER BY updatedAt DESC, id DESC
    `
    )
    .all() as CareerSaveRecord[];
  return rows;
}

function nextSaveFileName(id: number) {
  return `career_${String(id).padStart(3, "0")}.db`;
}

export function createCareerSave(input: {
  saveName: string;
  clubName: string;
  managerName: string;
  startingTeamId: number;
}): CareerSaveRecord {
  const db = getMetadataDb();
  const now = new Date().toISOString();
  const pendingDbPath = `__pending__${Date.now()}_${Math.random()
    .toString(36)
    .slice(2, 10)}`;

  const insertMeta = db.prepare(
    `
    INSERT INTO career_saves
    (saveName, clubName, currentSeason, currentWeek, createdAt, updatedAt, dbPath)
    VALUES (@saveName, @clubName, @currentSeason, @currentWeek, @createdAt, @updatedAt, @dbPath)
  `
  );

  let saveId = 0;
  let fullDbPath = "";
  try {
    // Use a unique temporary dbPath to avoid UNIQUE collisions on retries.
    const result = insertMeta.run({
      saveName: input.saveName,
      clubName: input.clubName,
      currentSeason: "Season 1 - 2026",
      currentWeek: 1,
      createdAt: now,
      updatedAt: now,
      dbPath: pendingDbPath
    });

    saveId = Number(result.lastInsertRowid);
    const filename = nextSaveFileName(saveId);
    fullDbPath = path.join(savesDir, filename);

    createCareerDatabase(fullDbPath, {
      clubName: input.clubName,
      startingTeamId: input.startingTeamId
    });

    db.prepare("UPDATE career_saves SET dbPath = ? WHERE id = ?").run(fullDbPath, saveId);
    updateAppSettings({ managerName: input.managerName });

    const created = db
      .prepare(
        `
        SELECT id, saveName, clubName, currentSeason, currentWeek, createdAt, updatedAt, dbPath
        FROM career_saves WHERE id = ?
      `
      )
      .get(saveId) as CareerSaveRecord | undefined;

    if (!created) {
      throw new Error("Failed to create career metadata.");
    }

    loadCareerSave(created.id);
    return created;
  } catch (error) {
    if (saveId > 0) {
      db.prepare("DELETE FROM career_saves WHERE id = ?").run(saveId);
    }
    if (fullDbPath && fs.existsSync(fullDbPath)) {
      fs.unlinkSync(fullDbPath);
    }
    throw error;
  }
}

export function loadCareerSave(saveId: number): CareerSaveRecord {
  const db = getMetadataDb();
  const record = db
    .prepare(
      `
      SELECT id, saveName, clubName, currentSeason, currentWeek, createdAt, updatedAt, dbPath
      FROM career_saves WHERE id = ?
    `
    )
    .get(saveId) as CareerSaveRecord | undefined;

  if (!record) {
    throw new Error("Career save not found.");
  }

  const resolvedPath = toAbsoluteDbPath(record.dbPath);
  if (!fs.existsSync(resolvedPath)) {
    throw new Error("Database file not found for selected career.");
  }

  if (activeDb) {
    activeDb.close();
    activeDb = null;
  }

  activeDb = openCareerDatabase(resolvedPath);
  activeDbPath = resolvedPath;

  const state = readCareerState(activeDb);
  const now = new Date().toISOString();
  db.prepare(
    `
    UPDATE career_saves
    SET clubName = ?, currentSeason = ?, currentWeek = ?, updatedAt = ?
    WHERE id = ?
  `
  ).run(state.clubName, state.currentSeason, state.currentWeek, now, saveId);

  return {
    ...record,
    clubName: state.clubName,
    currentSeason: state.currentSeason,
    currentWeek: state.currentWeek,
    updatedAt: now,
    dbPath: resolvedPath
  };
}

export function deleteCareerSave(saveId: number) {
  const db = getMetadataDb();
  const record = db
    .prepare("SELECT id, dbPath FROM career_saves WHERE id = ?")
    .get(saveId) as { id: number; dbPath: string } | undefined;

  if (!record) {
    throw new Error("Career save not found.");
  }

  const resolvedPath = toAbsoluteDbPath(record.dbPath);
  const isActive = activeDbPath === resolvedPath;
  if (isActive && activeDb) {
    activeDb.close();
    activeDb = null;
    activeDbPath = "";
  }

  db.prepare("DELETE FROM career_saves WHERE id = ?").run(saveId);

  try {
    unlinkWithRetries(resolvedPath);
    // SQLite WAL sidecars can remain after close on Windows.
    unlinkWithRetries(`${resolvedPath}-wal`);
    unlinkWithRetries(`${resolvedPath}-shm`);
  } catch (error) {
    const message = (error as Error)?.message ?? "Unknown filesystem error";
    throw new Error(
      `Career metadata was deleted, but save file is currently locked: ${resolvedPath}. Close other app instances and delete it manually if needed. (${message})`
    );
  }
}

export function getCurrentCareer(): CareerSaveRecord | null {
  if (!activeDbPath) return null;
  const db = getMetadataDb();
  const row = db
    .prepare(
      `
      SELECT id, saveName, clubName, currentSeason, currentWeek, createdAt, updatedAt, dbPath
      FROM career_saves
      WHERE dbPath = ?
      LIMIT 1
    `
    )
    .get(activeDbPath) as CareerSaveRecord | undefined;
  return row ?? null;
}

export function touchCurrentCareerMetadata() {
  if (!activeDb || !activeDbPath) return;
  const current = getCurrentCareer();
  if (!current) return;

  const state = readCareerState(activeDb);
  const db = getMetadataDb();
  db.prepare(
    `
    UPDATE career_saves
    SET clubName = ?, currentSeason = ?, currentWeek = ?, updatedAt = ?
    WHERE id = ?
  `
  ).run(
    state.clubName,
    state.currentSeason,
    state.currentWeek,
    new Date().toISOString(),
    current.id
  );
}

export function seedOrResetWorld(options?: { forceReset?: boolean }) {
  const database = getDb();
  const result = seedWorld(database, options);
  touchCurrentCareerMetadata();
  return result;
}

export function closeDatabase() {
  if (activeDb) {
    activeDb.close();
    activeDb = null;
    activeDbPath = "";
  }
  if (metadataDb) {
    metadataDb.close();
    metadataDb = null;
  }
}

export function getAppSettings(): AppSettings {
  const db = getMetadataDb();
  const rows = db
    .prepare("SELECT key, value FROM app_settings")
    .all() as Array<{ key: string; value: string }>;

  const lookup = new Map(rows.map((row) => [row.key, row.value]));
  return {
    compactMode: lookup.get("compactMode") === "1",
    autoSave: lookup.get("autoSave") !== "0",
    managerName: lookup.get("managerName") ?? "Manager"
  };
}

export function updateAppSettings(settings: Partial<AppSettings>) {
  const db = getMetadataDb();
  const upsert = db.prepare(
    `
    INSERT INTO app_settings (key, value)
    VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `
  );

  if (typeof settings.compactMode === "boolean") {
    upsert.run("compactMode", settings.compactMode ? "1" : "0");
  }
  if (typeof settings.autoSave === "boolean") {
    upsert.run("autoSave", settings.autoSave ? "1" : "0");
  }
  if (typeof settings.managerName === "string") {
    upsert.run("managerName", settings.managerName.trim() || "Manager");
  }
}

export function getLeagueSeasonSnapshot(): LeagueSeason | null {
  if (!activeDb) return null;
  const row = activeDb
    .prepare(
      `
      SELECT id, name, seasonNumber, currentWeek, status, createdAt
      FROM league_seasons
      ORDER BY id DESC LIMIT 1
    `
    )
    .get() as
    | {
        id: number;
        name: string;
        seasonNumber: number;
        currentWeek: number;
        status: LeagueSeasonStatus;
        createdAt: string;
      }
    | undefined;
  return row ?? null;
}
