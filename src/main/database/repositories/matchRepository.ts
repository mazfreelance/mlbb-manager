import { getDb } from "../db";
import type {
  MatchDetailResponse,
  MatchDraftEntry,
  MatchEvent,
  MatchEventsResponse,
  MatchResult,
  MatchesResponse
} from "../../../shared/api";

interface MatchRow {
  id: number;
  homeTeamId: number;
  awayTeamId: number;
  winnerTeamId: number;
  homeScore: number;
  awayScore: number;
  durationMinutes: number;
  matchDate: string;
  draftScoreHome: number;
  draftScoreAway: number;
  createdAt: string;
}

interface MatchEventRow {
  id: number;
  matchId: number;
  minute: number;
  eventType: MatchEvent["eventType"];
  description: string;
  teamId: number | null;
}

interface DraftRow {
  id: number;
  matchId: number;
  teamId: number;
  heroId: number;
  heroName: string;
  pickOrder: number;
  isBan: number;
}

export function createMatchRecord(input: Omit<MatchResult, "id">) {
  const db = getDb();
  const result = db
    .prepare(
      `
      INSERT INTO matches
      (homeTeamId, awayTeamId, winnerTeamId, homeScore, awayScore, durationMinutes, matchDate, draftScoreHome, draftScoreAway, createdAt)
      VALUES
      (@homeTeamId, @awayTeamId, @winnerTeamId, @homeScore, @awayScore, @durationMinutes, @matchDate, @draftScoreHome, @draftScoreAway, @createdAt)
    `
    )
    .run(input);

  return Number(result.lastInsertRowid);
}

export function insertMatchEvents(events: Array<Omit<MatchEvent, "id">>) {
  const db = getDb();
  const insert = db.prepare(
    `
    INSERT INTO match_events (matchId, minute, eventType, description, teamId)
    VALUES (@matchId, @minute, @eventType, @description, @teamId)
  `
  );

  const transaction = db.transaction((rows: Array<Omit<MatchEvent, "id">>) => {
    for (const row of rows) {
      insert.run(row);
    }
  });

  transaction(events);
}

export function getMatches(): MatchesResponse {
  const db = getDb();
  const rows = db
    .prepare(
      `
      SELECT id, homeTeamId, awayTeamId, winnerTeamId, homeScore, awayScore, durationMinutes, matchDate, draftScoreHome, draftScoreAway, createdAt
      FROM matches
      ORDER BY id DESC
      LIMIT 50
    `
    )
    .all() as MatchRow[];

  return { matches: rows };
}

export function getMatchById(matchId: number): MatchResult | null {
  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT id, homeTeamId, awayTeamId, winnerTeamId, homeScore, awayScore, durationMinutes, matchDate, draftScoreHome, draftScoreAway, createdAt
      FROM matches
      WHERE id = ?
    `
    )
    .get(matchId) as MatchRow | undefined;

  return row ?? null;
}

export function getMatchEvents(matchId: number): MatchEventsResponse {
  const db = getDb();
  const rows = db
    .prepare(
      `
      SELECT id, matchId, minute, eventType, description, teamId
      FROM match_events
      WHERE matchId = ?
      ORDER BY minute ASC, id ASC
    `
    )
    .all(matchId) as MatchEventRow[];

  return { events: rows };
}

export function getMatchWithDrafts(matchId: number): MatchDetailResponse | null {
  const match = getMatchById(matchId);
  if (!match) return null;

  const db = getDb();
  const rows = db
    .prepare(
      `
      SELECT d.id, d.matchId, d.teamId, d.heroId, h.name AS heroName, d.pickOrder, d.isBan
      FROM drafts d
      INNER JOIN heroes h ON h.id = d.heroId
      WHERE d.matchId = ?
      ORDER BY d.pickOrder ASC, d.id ASC
    `
    )
    .all(matchId) as DraftRow[];

  const drafts: MatchDraftEntry[] = rows.map((row) => ({
    teamId: row.teamId,
    heroId: row.heroId,
    heroName: row.heroName,
    pickOrder: row.pickOrder,
    isBan: row.isBan === 1
  }));

  return { match, drafts };
}
