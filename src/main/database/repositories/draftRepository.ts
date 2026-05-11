import type {
  DraftActionType,
  DraftSession,
  DraftSessionAction,
  DraftSessionStatus,
  DraftTeamSide,
  MatchDraftEntry
} from "../../../shared/api";
import { getDb } from "../db";

export function insertDraftEntries(matchId: number, entries: MatchDraftEntry[]) {
  const db = getDb();
  const insert = db.prepare(
    `
    INSERT INTO drafts (matchId, teamId, heroId, pickOrder, isBan)
    VALUES (@matchId, @teamId, @heroId, @pickOrder, @isBan)
  `
  );

  const transaction = db.transaction((rows: MatchDraftEntry[]) => {
    for (const row of rows) {
      insert.run({
        matchId,
        teamId: row.teamId,
        heroId: row.heroId,
        pickOrder: row.pickOrder,
        isBan: row.isBan ? 1 : 0
      });
    }
  });

  transaction(entries);
}

interface DraftSessionRow {
  id: number;
  homeTeamId: number;
  awayTeamId: number;
  status: DraftSessionStatus;
  currentTurn: number;
  maxTurns: number;
  createdAt: string;
  updatedAt: string;
}

interface DraftSessionActionRow {
  id: number;
  sessionId: number;
  actionType: DraftActionType;
  teamId: number;
  teamSide: DraftTeamSide;
  heroId: number;
  turnNumber: number;
  createdAt: string;
}

export function clearDraftSessions() {
  const db = getDb();
  db.prepare("DELETE FROM draft_session_actions").run();
  db.prepare("DELETE FROM draft_sessions").run();
}

export function createDraftSession(input: {
  homeTeamId: number;
  awayTeamId: number;
  maxTurns: number;
}) {
  const db = getDb();
  const now = new Date().toISOString();
  const result = db
    .prepare(
      `
      INSERT INTO draft_sessions (homeTeamId, awayTeamId, status, currentTurn, maxTurns, createdAt, updatedAt)
      VALUES (@homeTeamId, @awayTeamId, 'ACTIVE', 1, @maxTurns, @createdAt, @updatedAt)
    `
    )
    .run({
      homeTeamId: input.homeTeamId,
      awayTeamId: input.awayTeamId,
      maxTurns: input.maxTurns,
      createdAt: now,
      updatedAt: now
    });
  return Number(result.lastInsertRowid);
}

export function getActiveDraftSession(): DraftSession | null {
  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT id, homeTeamId, awayTeamId, status, currentTurn, maxTurns, createdAt, updatedAt
      FROM draft_sessions
      WHERE status = 'ACTIVE'
      ORDER BY id DESC
      LIMIT 1
    `
    )
    .get() as DraftSessionRow | undefined;
  return row ?? null;
}

export function getDraftSessionById(sessionId: number): DraftSession | null {
  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT id, homeTeamId, awayTeamId, status, currentTurn, maxTurns, createdAt, updatedAt
      FROM draft_sessions
      WHERE id = ?
    `
    )
    .get(sessionId) as DraftSessionRow | undefined;
  return row ?? null;
}

export function updateDraftSessionState(input: {
  sessionId: number;
  currentTurn: number;
  status?: DraftSessionStatus;
}) {
  const db = getDb();
  db.prepare(
    `
    UPDATE draft_sessions
    SET currentTurn = @currentTurn,
        status = COALESCE(@status, status),
        updatedAt = @updatedAt
    WHERE id = @sessionId
  `
  ).run({
    ...input,
    updatedAt: new Date().toISOString(),
    status: input.status ?? null
  });
}

export function addDraftAction(input: {
  sessionId: number;
  actionType: DraftActionType;
  teamId: number;
  teamSide: DraftTeamSide;
  heroId: number;
  turnNumber: number;
}) {
  const db = getDb();
  db.prepare(
    `
    INSERT INTO draft_session_actions (sessionId, actionType, teamId, teamSide, heroId, turnNumber, createdAt)
    VALUES (@sessionId, @actionType, @teamId, @teamSide, @heroId, @turnNumber, @createdAt)
  `
  ).run({
    ...input,
    createdAt: new Date().toISOString()
  });
}

export function getDraftActions(sessionId: number): DraftSessionAction[] {
  const db = getDb();
  return db
    .prepare(
      `
      SELECT id, sessionId, actionType, teamId, teamSide, heroId, turnNumber, createdAt
      FROM draft_session_actions
      WHERE sessionId = ?
      ORDER BY turnNumber ASC, id ASC
    `
    )
    .all(sessionId) as DraftSessionActionRow[];
}
