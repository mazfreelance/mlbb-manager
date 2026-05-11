import type { SimulateMatchResponse } from "../../shared/api";
import { insertDraftEntries } from "../database/repositories/draftRepository";
import { getHeroes } from "../database/repositories/heroRepository";
import {
  createMatchRecord,
  getMatchEvents,
  insertMatchEvents
} from "../database/repositories/matchRepository";
import {
  getPlayersByTeamId,
  insertPlayerFormRatings
} from "../database/repositories/playerRepository";
import { getTeamById } from "../database/repositories/teamRepository";
import { runDraftSimulation } from "./draftEngine";
import { generateMatchTimeline } from "./matchEventGenerator";
import { simulateMatchResult } from "./matchEngine";

export function simulateAndPersistMatch(input: {
  homeTeamId: number;
  awayTeamId: number;
}): SimulateMatchResponse {
  const homeTeam = getTeamById(input.homeTeamId);
  const awayTeam = getTeamById(input.awayTeamId);
  if (!homeTeam || !awayTeam) {
    throw new Error("One or both teams not found.");
  }
  if (homeTeam.id === awayTeam.id) {
    throw new Error("Teams must be different.");
  }

  const homePlayers = getPlayersByTeamId(homeTeam.id);
  const awayPlayers = getPlayersByTeamId(awayTeam.id);
  if (homePlayers.length === 0 || awayPlayers.length === 0) {
    throw new Error("Both teams must have players before simulating.");
  }

  const heroesPool = getHeroes();
  const draft = runDraftSimulation(
    { team: homeTeam, players: homePlayers },
    { team: awayTeam, players: awayPlayers },
    heroesPool
  );

  const matchCore = simulateMatchResult({
    homeTeam,
    awayTeam,
    homePlayers,
    awayPlayers,
    homeDraftScore: draft.home.draftScore,
    awayDraftScore: draft.away.draftScore
  });

  const nowIso = new Date().toISOString();
  const matchId = createMatchRecord({
    homeTeamId: homeTeam.id,
    awayTeamId: awayTeam.id,
    winnerTeamId: matchCore.winnerTeamId,
    homeScore: matchCore.homeScore,
    awayScore: matchCore.awayScore,
    durationMinutes: matchCore.durationMinutes,
    matchDate: nowIso,
    draftScoreHome: matchCore.draftScoreHome,
    draftScoreAway: matchCore.draftScoreAway,
    createdAt: nowIso
  });

  const timelineBase = generateMatchTimeline({
    matchId,
    homeTeam,
    awayTeam,
    winnerTeamId: matchCore.winnerTeamId,
    durationMinutes: matchCore.durationMinutes
  });
  insertMatchEvents(timelineBase);
  insertDraftEntries(matchId, draft.entries);
  insertPlayerFormRatings({
    playerIds: [...homePlayers, ...awayPlayers].map((player) => player.id),
    matchId,
    winningTeamId: matchCore.winnerTeamId
  });
  const savedTimeline = getMatchEvents(matchId).events;

  return {
    matchId,
    winnerTeamId: matchCore.winnerTeamId,
    homeScore: matchCore.homeScore,
    awayScore: matchCore.awayScore,
    durationMinutes: matchCore.durationMinutes,
    timeline: savedTimeline,
    draftSummary: {
      homeDraftScore: draft.home.draftScore,
      awayDraftScore: draft.away.draftScore,
      picks: draft.entries.filter((entry) => !entry.isBan),
      bans: draft.entries.filter((entry) => entry.isBan)
    }
  };
}
