import type { AdvanceWeekResponse } from "../../shared/api";
import { getFixtures, setFixtureResult } from "../database/repositories/fixtureRepository";
import { getGameState } from "../database/repositories/gameStateRepository";
import { getCurrentSeason, updateSeasonProgress } from "../database/repositories/leagueRepository";
import { getTeamById } from "../database/repositories/teamRepository";
import { buildWeeklyInboxMessages } from "../inbox/inboxGenerator";
import { createInboxMessage } from "../inbox/inboxService";
import { simulateAndPersistMatch } from "../match/matchSimulationService";
import { applyResultToStandings } from "./standingsService";

const MAX_WEEKS = 7;

export function advanceLeagueWeek(): AdvanceWeekResponse {
  const season = getCurrentSeason();
  if (!season) {
    throw new Error("No league season found. Create a season first.");
  }

  if (season.status === "COMPLETED") {
    return {
      success: true,
      season,
      simulatedMatches: 0,
      completed: true,
      message: "Season already completed."
    };
  }

  const fixtures = getFixtures(season.id, season.currentWeek).filter(
    (fixture) => fixture.status === "PENDING"
  );

  let simulatedMatches = 0;
  const gameState = getGameState();

  for (const fixture of fixtures) {
    const result = simulateAndPersistMatch({
      homeTeamId: fixture.homeTeamId,
      awayTeamId: fixture.awayTeamId
    });

    setFixtureResult(fixture.id, result.matchId);
    applyResultToStandings({
      seasonId: season.id,
      homeTeamId: fixture.homeTeamId,
      awayTeamId: fixture.awayTeamId,
      winnerTeamId: result.winnerTeamId
    });

    const homeTeam = getTeamById(fixture.homeTeamId);
    const awayTeam = getTeamById(fixture.awayTeamId);
    const winnerTeam = getTeamById(result.winnerTeamId);
    if (homeTeam && awayTeam && winnerTeam) {
      const messages = buildWeeklyInboxMessages({
        homeTeam,
        awayTeam,
        winnerTeam,
        durationMinutes: result.durationMinutes
      });
      for (const message of messages) {
        createInboxMessage({
          ...message,
          createdDay: gameState.currentDay
        });
      }
    }

    simulatedMatches += 1;
  }

  const nextWeek = season.currentWeek + 1;
  const completed = nextWeek > MAX_WEEKS;
  updateSeasonProgress(season.id, {
    currentWeek: completed ? MAX_WEEKS : nextWeek,
    status: completed ? "COMPLETED" : "ACTIVE"
  });

  const updatedSeason = getCurrentSeason();
  if (!updatedSeason) {
    throw new Error("Unable to reload season after advancing week.");
  }

  if (completed) {
    createInboxMessage({
      title: "Season Completed",
      message: `${updatedSeason.name} has concluded. Review final standings.`,
      type: "SYSTEM",
      createdDay: gameState.currentDay
    });
  }

  return {
    success: true,
    season: updatedSeason,
    simulatedMatches,
    completed,
    message: completed
      ? "Final week simulated. Season completed."
      : `Week ${season.currentWeek} simulated successfully.`
  };
}
