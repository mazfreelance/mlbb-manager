import type { Team } from "../../../shared/api";
import { getDb } from "../db";

interface TeamRow {
  id: number;
  name: string;
  region: string;
  reputation: number;
  budget: number;
  morale: number;
}

export function getTeams(): Team[] {
  const db = getDb();
  return db
    .prepare(
      `
      SELECT id, name, region, reputation, budget, morale
      FROM teams
      ORDER BY id ASC
    `
    )
    .all() as TeamRow[];
}

export function getTeamById(teamId: number): Team | null {
  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT id, name, region, reputation, budget, morale
      FROM teams
      WHERE id = ?
    `
    )
    .get(teamId) as TeamRow | undefined;

  return row ?? null;
}

export function refreshTeamMoraleFromPlayers() {
  const db = getDb();
  const teams = db
    .prepare("SELECT id FROM teams ORDER BY id ASC")
    .all() as Array<{ id: number }>;

  const getAverageMorale = db.prepare(
    "SELECT AVG(morale) AS avgMorale FROM players WHERE teamId = ?"
  );
  const updateTeamMorale = db.prepare(
    "UPDATE teams SET morale = ? WHERE id = ?"
  );

  const transaction = db.transaction(() => {
    for (const team of teams) {
      const row = getAverageMorale.get(team.id) as { avgMorale: number | null };
      const nextMorale = row.avgMorale === null ? 50 : Number(row.avgMorale.toFixed(1));
      updateTeamMorale.run(nextMorale, team.id);
    }
  });

  transaction();
}

export function getTeamsCount() {
  const db = getDb();
  const row = db.prepare("SELECT COUNT(1) AS count FROM teams").get() as {
    count: number;
  };
  return row.count;
}

export function updateTeamBudget(teamId: number, nextBudget: number) {
  const db = getDb();
  db.prepare("UPDATE teams SET budget = ? WHERE id = ?").run(nextBudget, teamId);
}
