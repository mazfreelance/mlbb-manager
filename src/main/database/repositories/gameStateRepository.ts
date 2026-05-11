import type { GameState } from "../../../shared/api";
import { getDb } from "../db";

interface GameStateRow {
  id: number;
  currentDay: number;
  currentSeason: string;
  currentWeek: number;
}

export function getGameState(): GameState {
  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT id, currentDay, currentSeason, currentWeek
      FROM game_state
      WHERE id = 1
    `
    )
    .get() as GameStateRow | undefined;

  if (!row) {
    throw new Error("Game state not found.");
  }

  return row;
}

export function updateGameState(nextState: {
  currentDay: number;
  currentSeason: string;
  currentWeek: number;
}) {
  const db = getDb();
  db.prepare(
    `
    UPDATE game_state
    SET currentDay = @currentDay,
        currentSeason = @currentSeason,
        currentWeek = @currentWeek
    WHERE id = 1
  `
  ).run(nextState);
}
