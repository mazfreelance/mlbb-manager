import type { CreateSeasonResponse, LeagueSeasonResponse } from "../../shared/api";
import { createFixtures, getFixtures } from "../database/repositories/fixtureRepository";
import {
  createSeasonRecord,
  getCurrentSeason
} from "../database/repositories/leagueRepository";
import { initializeStandings } from "../database/repositories/standingsRepository";
import { getTeams } from "../database/repositories/teamRepository";
import { createInboxMessage } from "../inbox/inboxService";
import { generateRoundRobinFixtures } from "./fixtureGenerator";

export function getLeagueSeason(): LeagueSeasonResponse {
  return { season: getCurrentSeason() };
}

export function createSeason(): CreateSeasonResponse {
  const existing = getCurrentSeason();
  if (existing && existing.status !== "COMPLETED") {
    return {
      success: true,
      season: existing,
      fixturesCount: getFixtures(existing.id).length,
      message: "Season already exists and is active."
    };
  }

  const teams = getTeams();
  if (teams.length !== 8) {
    throw new Error("Season creation requires exactly 8 teams.");
  }

  const seasonNumber = existing ? existing.seasonNumber + 1 : 1;
  const seasonName = `MPL Simulator Season ${seasonNumber}`;
  const seasonId = createSeasonRecord({
    name: seasonName,
    seasonNumber,
    currentWeek: 1,
    status: "PRESEASON",
    createdAt: new Date().toISOString()
  });

  const fixtures = generateRoundRobinFixtures(seasonId, teams);
  createFixtures(fixtures);
  initializeStandings(seasonId, teams.map((team) => team.id));

  const season = getCurrentSeason();
  if (!season) throw new Error("Failed to load newly created season.");

  createInboxMessage({
    title: "Season Created",
    message: `${season.name} is ready. Week 1 fixtures are available.`,
    type: "SYSTEM",
    createdDay: 1
  });

  return {
    success: true,
    season,
    fixturesCount: fixtures.length,
    message: "Season and fixtures created successfully."
  };
}
