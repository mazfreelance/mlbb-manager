import type { Player, Team } from "../../shared/api";
import type { MatchSimulationResult, TeamPowerBreakdown } from "./matchTypes";

function randomFloat(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function average(numbers: number[]) {
  if (numbers.length === 0) return 0;
  return numbers.reduce((sum, value) => sum + value, 0) / numbers.length;
}

function buildTeamPower(
  team: Team,
  players: Player[],
  draftScore: number
): TeamPowerBreakdown {
  const averagePlayerSkill = average(
    players.map((player) => (player.mechanics + player.macro) / 2)
  );
  const moraleBonus = team.morale / 10;
  const randomFactor = randomFloat(-10, 10);
  const teamPower = averagePlayerSkill + draftScore + moraleBonus + randomFactor;

  return {
    teamId: team.id,
    averagePlayerSkill: Number(averagePlayerSkill.toFixed(2)),
    moraleBonus: Number(moraleBonus.toFixed(2)),
    draftScore: Number(draftScore.toFixed(2)),
    randomFactor: Number(randomFactor.toFixed(2)),
    teamPower: Number(teamPower.toFixed(2))
  };
}

export function simulateMatchResult(input: {
  homeTeam: Team;
  awayTeam: Team;
  homePlayers: Player[];
  awayPlayers: Player[];
  homeDraftScore: number;
  awayDraftScore: number;
}): MatchSimulationResult {
  const homePower = buildTeamPower(
    input.homeTeam,
    input.homePlayers,
    input.homeDraftScore
  );
  const awayPower = buildTeamPower(
    input.awayTeam,
    input.awayPlayers,
    input.awayDraftScore
  );

  let winnerTeamId =
    homePower.teamPower >= awayPower.teamPower
      ? input.homeTeam.id
      : input.awayTeam.id;

  // Small tie-break randomness to avoid deterministic dead ties.
  if (Math.abs(homePower.teamPower - awayPower.teamPower) < 0.2) {
    winnerTeamId = Math.random() < 0.5 ? input.homeTeam.id : input.awayTeam.id;
  }

  const homeScore = winnerTeamId === input.homeTeam.id ? 1 : 0;
  const awayScore = winnerTeamId === input.awayTeam.id ? 1 : 0;

  const powerGap = Math.abs(homePower.teamPower - awayPower.teamPower);
  const closerMatchBonus = Math.max(0, 6 - Math.min(6, powerGap / 4));
  const durationMinutes = Math.round(13 + closerMatchBonus + randomFloat(0, 5));

  return {
    winnerTeamId,
    homeScore,
    awayScore,
    durationMinutes,
    draftScoreHome: input.homeDraftScore,
    draftScoreAway: input.awayDraftScore,
    homePower,
    awayPower
  };
}
