import { getDb } from "../db";
import type { LeagueSeason, LeagueSeasonStatus } from "../../../shared/api";

interface LeagueSeasonRow {
  id: number;
  name: string;
  seasonNumber: number;
  currentWeek: number;
  status: LeagueSeasonStatus;
  createdAt: string;
}

export function getCurrentSeason(): LeagueSeason | null {
  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT id, name, seasonNumber, currentWeek, status, createdAt
      FROM league_seasons
      ORDER BY id DESC
      LIMIT 1
    `
    )
    .get() as LeagueSeasonRow | undefined;

  return row ?? null;
}

export function createSeasonRecord(input: {
  name: string;
  seasonNumber: number;
  currentWeek: number;
  status: LeagueSeasonStatus;
  createdAt: string;
}) {
  const db = getDb();
  const result = db
    .prepare(
      `
      INSERT INTO league_seasons (name, seasonNumber, currentWeek, status, createdAt)
      VALUES (@name, @seasonNumber, @currentWeek, @status, @createdAt)
    `
    )
    .run(input);

  return Number(result.lastInsertRowid);
}

export function updateSeasonProgress(seasonId: number, input: { currentWeek: number; status: LeagueSeasonStatus }) {
  const db = getDb();
  db.prepare(
    `
    UPDATE league_seasons
    SET currentWeek = @currentWeek, status = @status
    WHERE id = @seasonId
  `
  ).run({
    seasonId,
    currentWeek: input.currentWeek,
    status: input.status
  });
}
