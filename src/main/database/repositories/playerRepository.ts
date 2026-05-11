import type { Player, PlayerProfile } from "../../../shared/api";
import { getDb } from "../db";

interface PlayerRow {
  id: number;
  name: string;
  role: Player["role"];
  age: number;
  nationality: string;
  mechanics: number;
  macro: number;
  heroPool: number;
  morale: number;
  potential: number;
  salary: number;
  teamId: number | null;
}

export interface SimPlayer {
  id: number;
  mechanics: number;
  macro: number;
  morale: number;
  potential: number;
}

export function getPlayers(): Player[] {
  const db = getDb();
  const rows = db
    .prepare(
      `
      SELECT id, name, role, age, nationality, mechanics, macro, heroPool, morale, potential, salary, teamId
      FROM players
      ORDER BY id ASC
    `
    )
    .all() as PlayerRow[];
  return rows;
}

export function getPlayersByTeamId(teamId: number): Player[] {
  const db = getDb();
  const rows = db
    .prepare(
      `
      SELECT id, name, role, age, nationality, mechanics, macro, heroPool, morale, potential, salary, teamId
      FROM players
      WHERE teamId = ?
      ORDER BY id ASC
    `
    )
    .all(teamId) as PlayerRow[];
  return rows;
}

export function getUnsignedPlayers(): Player[] {
  const db = getDb();
  return db
    .prepare(
      `
      SELECT id, name, role, age, nationality, mechanics, macro, heroPool, morale, potential, salary, teamId
      FROM players
      WHERE teamId IS NULL
      ORDER BY potential DESC, mechanics DESC
    `
    )
    .all() as PlayerRow[];
}

export function getPlayerById(playerId: number): Player | null {
  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT id, name, role, age, nationality, mechanics, macro, heroPool, morale, potential, salary, teamId
      FROM players
      WHERE id = ?
    `
    )
    .get(playerId) as PlayerRow | undefined;
  return row ?? null;
}

export function assignPlayerToTeam(playerId: number, teamId: number) {
  const db = getDb();
  db.prepare("UPDATE players SET teamId = ? WHERE id = ?").run(teamId, playerId);
}

export function getPlayersForSimulation(): SimPlayer[] {
  const db = getDb();
  return db
    .prepare(
      `
      SELECT id, mechanics, macro, morale, potential
      FROM players
      ORDER BY id ASC
    `
    )
    .all() as SimPlayer[];
}

export function updatePlayerSimulationStats(player: {
  id: number;
  mechanics: number;
  macro: number;
  morale: number;
}) {
  const db = getDb();
  db.prepare(
    `
    UPDATE players
    SET mechanics = @mechanics,
        macro = @macro,
        morale = @morale
    WHERE id = @id
  `
  ).run(player);
}

export function getPlayersCount() {
  const db = getDb();
  const row = db.prepare("SELECT COUNT(1) AS count FROM players").get() as {
    count: number;
  };
  return row.count;
}

export function insertPlayerFormRatings(input: {
  playerIds: number[];
  matchId: number;
  winningTeamId: number;
}) {
  const db = getDb();
  const now = new Date().toISOString();
  const insert = db.prepare(
    `
    INSERT INTO player_form_history (playerId, matchId, rating, createdAt)
    VALUES (@playerId, @matchId, @rating, @createdAt)
  `
  );

  const getTeam = db.prepare("SELECT teamId FROM players WHERE id = ?");

  const tx = db.transaction(() => {
    for (const playerId of input.playerIds) {
      const teamRow = getTeam.get(playerId) as { teamId: number | null } | undefined;
      if (!teamRow?.teamId) continue;
      const won = teamRow.teamId === input.winningTeamId;
      const rating = Math.max(5, Math.min(10, (won ? 7.2 : 6.3) + Math.random() * 1.8));
      insert.run({
        playerId,
        matchId: input.matchId,
        rating: Number(rating.toFixed(2)),
        createdAt: now
      });
    }
  });
  tx();
}

export function getPlayerProfile(playerId: number): PlayerProfile | null {
  const player = getPlayerById(playerId);
  if (!player) return null;
  const db = getDb();
  const rows = db
    .prepare(
      `
      SELECT rating
      FROM player_form_history
      WHERE playerId = ?
      ORDER BY id DESC
      LIMIT 5
    `
    )
    .all(playerId) as Array<{ rating: number }>;

  const recentForm = rows.map((row) => row.rating).reverse();
  const overall = Math.round((player.mechanics + player.macro + player.potential) / 3);

  return { player, recentForm, overall };
}
