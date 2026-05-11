import { getDb } from "../db";
import type { LeagueStanding } from "../../../shared/api";

interface LeagueStandingRow {
  id: number;
  seasonId: number;
  teamId: number;
  played: number;
  wins: number;
  losses: number;
  points: number;
  form: string;
}

export function initializeStandings(seasonId: number, teamIds: number[]) {
  const db = getDb();
  const insert = db.prepare(
    `
    INSERT OR IGNORE INTO league_standings (seasonId, teamId, played, wins, losses, points)
    VALUES (@seasonId, @teamId, 0, 0, 0, 0)
  `
  );

  const transaction = db.transaction(() => {
    for (const teamId of teamIds) {
      insert.run({ seasonId, teamId });
    }
  });
  transaction();
}

export function getStandings(seasonId: number): LeagueStanding[] {
  const db = getDb();
  const rows = db
    .prepare(
      `
      SELECT id, seasonId, teamId, played, wins, losses, points
      , form
      FROM league_standings
      WHERE seasonId = ?
      ORDER BY points DESC, wins DESC, losses ASC, teamId ASC
    `
    )
    .all(seasonId) as LeagueStandingRow[];
  return rows.map((row) => ({
    ...row,
    form: JSON.parse(row.form || "[]") as string[]
  }));
}

function appendForm(formValue: string, token: "W" | "L") {
  const parsed = JSON.parse(formValue || "[]") as string[];
  return JSON.stringify([...parsed, token].slice(-5));
}

export function applyMatchResultToStandings(input: {
  seasonId: number;
  winnerTeamId: number;
  loserTeamId: number;
}) {
  const db = getDb();
  const updateWinner = db.prepare(
    `
    UPDATE league_standings
    SET played = played + 1,
        wins = wins + 1,
        points = points + 3,
        form = @form
    WHERE seasonId = ? AND teamId = ?
  `
  );
  const updateLoser = db.prepare(
    `
    UPDATE league_standings
    SET played = played + 1,
        losses = losses + 1,
        form = @form
    WHERE seasonId = ? AND teamId = ?
  `
  );

  const transaction = db.transaction(() => {
    const winnerFormRow = db
      .prepare("SELECT form FROM league_standings WHERE seasonId = ? AND teamId = ?")
      .get(input.seasonId, input.winnerTeamId) as { form: string };
    const loserFormRow = db
      .prepare("SELECT form FROM league_standings WHERE seasonId = ? AND teamId = ?")
      .get(input.seasonId, input.loserTeamId) as { form: string };
    updateWinner.run({ form: appendForm(winnerFormRow?.form ?? "[]", "W") }, input.seasonId, input.winnerTeamId);
    updateLoser.run({ form: appendForm(loserFormRow?.form ?? "[]", "L") }, input.seasonId, input.loserTeamId);
  });

  transaction();
}
