import { applyMatchResultToStandings, getStandings } from "../database/repositories/standingsRepository";

export function applyResultToStandings(input: {
  seasonId: number;
  homeTeamId: number;
  awayTeamId: number;
  winnerTeamId: number;
}) {
  const loserTeamId =
    input.winnerTeamId === input.homeTeamId ? input.awayTeamId : input.homeTeamId;

  applyMatchResultToStandings({
    seasonId: input.seasonId,
    winnerTeamId: input.winnerTeamId,
    loserTeamId
  });
}

export function getSeasonStandings(seasonId: number) {
  return getStandings(seasonId);
}
