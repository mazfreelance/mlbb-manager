import { getDb } from "../db";
import type { LeagueFixture } from "../../../shared/api";

interface LeagueFixtureRow {
  id: number;
  seasonId: number;
  week: number;
  homeTeamId: number;
  awayTeamId: number;
  matchId: number | null;
  status: "PENDING" | "COMPLETED";
}

export function createFixtures(fixtures: Array<Omit<LeagueFixture, "id">>) {
  const db = getDb();
  const insert = db.prepare(
    `
    INSERT INTO league_fixtures (seasonId, week, homeTeamId, awayTeamId, matchId, status)
    VALUES (@seasonId, @week, @homeTeamId, @awayTeamId, @matchId, @status)
  `
  );

  const transaction = db.transaction((rows: Array<Omit<LeagueFixture, "id">>) => {
    for (const row of rows) insert.run(row);
  });
  transaction(fixtures);
}

export function getFixtures(seasonId?: number, week?: number): LeagueFixture[] {
  const db = getDb();
  if (seasonId && week) {
    return db
      .prepare(
        `
        SELECT id, seasonId, week, homeTeamId, awayTeamId, matchId, status
        FROM league_fixtures
        WHERE seasonId = ? AND week = ?
        ORDER BY id ASC
      `
      )
      .all(seasonId, week) as LeagueFixtureRow[];
  }

  if (seasonId) {
    return db
      .prepare(
        `
        SELECT id, seasonId, week, homeTeamId, awayTeamId, matchId, status
        FROM league_fixtures
        WHERE seasonId = ?
        ORDER BY week ASC, id ASC
      `
      )
      .all(seasonId) as LeagueFixtureRow[];
  }

  return db
    .prepare(
      `
      SELECT id, seasonId, week, homeTeamId, awayTeamId, matchId, status
      FROM league_fixtures
      ORDER BY seasonId DESC, week ASC, id ASC
    `
    )
    .all() as LeagueFixtureRow[];
}

export function setFixtureResult(fixtureId: number, matchId: number) {
  const db = getDb();
  db.prepare(
    `
    UPDATE league_fixtures
    SET matchId = ?, status = 'COMPLETED'
    WHERE id = ?
  `
  ).run(matchId, fixtureId);
}
