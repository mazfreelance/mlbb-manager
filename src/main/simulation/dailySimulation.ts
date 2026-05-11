import type { GameState } from "../../shared/api";
import { getDb } from "../database/db";
import { getGameState, updateGameState } from "../database/repositories/gameStateRepository";
import {
  getPlayersForSimulation,
  updatePlayerSimulationStats
} from "../database/repositories/playerRepository";
import { refreshTeamMoraleFromPlayers } from "../database/repositories/teamRepository";
import { applyDailyMorale } from "./moraleSystem";
import { applyPlayerProgression } from "./playerProgression";

function parseSeason(seasonLabel: string) {
  const match = /Season\s+(\d+)\s*-\s*(\d+)/i.exec(seasonLabel);
  if (!match) {
    return { seasonNumber: 1, year: 2026 };
  }
  return {
    seasonNumber: Number(match[1]),
    year: Number(match[2])
  };
}

function getNextCalendarState(state: GameState) {
  let nextDay = state.currentDay + 1;
  let nextWeek = state.currentWeek;
  let nextSeason = state.currentSeason;

  if (nextDay % 7 === 1) {
    nextWeek += 1;
  }

  if (nextWeek > 52) {
    const parsed = parseSeason(state.currentSeason);
    nextWeek = 1;
    nextDay = 1;
    nextSeason = `Season ${parsed.seasonNumber + 1} - ${parsed.year + 1}`;
  }

  return {
    currentDay: nextDay,
    currentWeek: nextWeek,
    currentSeason: nextSeason
  };
}

export function runDailySimulationTick() {
  const db = getDb();
  const currentState = getGameState();
  const players = getPlayersForSimulation();
  const nextCalendarState = getNextCalendarState(currentState);

  const transaction = db.transaction(() => {
    for (const player of players) {
      const nextMorale = applyDailyMorale(player.morale);
      const progression = applyPlayerProgression(
        player.mechanics,
        player.macro,
        player.potential
      );

      updatePlayerSimulationStats({
        id: player.id,
        morale: nextMorale,
        mechanics: progression.mechanics,
        macro: progression.macro
      });
    }

    updateGameState(nextCalendarState);
    refreshTeamMoraleFromPlayers();
  });

  transaction();

  return getGameState();
}
