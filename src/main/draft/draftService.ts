import type {
  DraftActionRequest,
  DraftActionType,
  DraftScoreBreakdown,
  DraftStateResponse,
  DraftTeamSide,
  DraftTurn,
  Hero,
  StartDraftRequest
} from "../../shared/api";
import {
  addDraftAction,
  clearDraftSessions,
  createDraftSession,
  getActiveDraftSession,
  getDraftActions,
  getDraftSessionById,
  updateDraftSessionState
} from "../database/repositories/draftRepository";
import { getHeroes } from "../database/repositories/heroRepository";
import { getPlayersByTeamId } from "../database/repositories/playerRepository";
import { getTeamById } from "../database/repositories/teamRepository";

const TURN_ORDER: DraftTurn[] = [
  { turnNumber: 1, actionType: "BAN", teamSide: "HOME" },
  { turnNumber: 2, actionType: "BAN", teamSide: "AWAY" },
  { turnNumber: 3, actionType: "BAN", teamSide: "HOME" },
  { turnNumber: 4, actionType: "BAN", teamSide: "AWAY" },
  { turnNumber: 5, actionType: "BAN", teamSide: "HOME" },
  { turnNumber: 6, actionType: "BAN", teamSide: "AWAY" },
  { turnNumber: 7, actionType: "PICK", teamSide: "HOME" },
  { turnNumber: 8, actionType: "PICK", teamSide: "AWAY" },
  { turnNumber: 9, actionType: "PICK", teamSide: "AWAY" },
  { turnNumber: 10, actionType: "PICK", teamSide: "HOME" },
  { turnNumber: 11, actionType: "PICK", teamSide: "HOME" },
  { turnNumber: 12, actionType: "PICK", teamSide: "AWAY" },
  { turnNumber: 13, actionType: "PICK", teamSide: "AWAY" },
  { turnNumber: 14, actionType: "PICK", teamSide: "HOME" },
  { turnNumber: 15, actionType: "PICK", teamSide: "HOME" },
  { turnNumber: 16, actionType: "PICK", teamSide: "AWAY" }
];

function toTwo(value: number) {
  return Number(value.toFixed(2));
}

function getRoleFitScore(hero: Hero, teamId: number) {
  const players = getPlayersByTeamId(teamId);
  const preferredByRole: Record<string, Hero["role"][]> = {
    EXP: ["Fighter", "Tank"],
    Jungle: ["Assassin", "Fighter"],
    Mid: ["Mage", "Assassin"],
    Gold: ["Marksman", "Mage"],
    Roam: ["Support", "Tank"]
  };
  let fit = 0;
  for (const player of players) {
    if (preferredByRole[player.role]?.includes(hero.role)) fit += 1;
  }
  return fit;
}

function computeScore(teamId: number, pickedHeroIds: number[], enemyHeroIds: number[]) {
  const heroes = getHeroes();
  const picks = heroes.filter((hero) => pickedHeroIds.includes(hero.id));
  if (picks.length === 0) {
    return { roleFit: 0, synergy: 0, counter: 0, meta: 0, total: 0 };
  }
  const roleFit = toTwo(picks.reduce((sum, hero) => sum + getRoleFitScore(hero, teamId), 0) * 1.6);
  const uniqueRoles = new Set(picks.map((hero) => hero.role)).size;
  const synergy = toTwo(uniqueRoles * 1.8);
  const enemyAvgDifficulty =
    heroes.filter((hero) => enemyHeroIds.includes(hero.id)).reduce((sum, hero) => sum + hero.difficulty, 0) /
    Math.max(enemyHeroIds.length, 1);
  const teamAvgDifficulty = picks.reduce((sum, hero) => sum + hero.difficulty, 0) / picks.length;
  const counter = toTwo(Math.max(-2, Math.min(4, enemyAvgDifficulty - teamAvgDifficulty)));
  const meta = toTwo(picks.reduce((sum, hero) => sum + hero.metaScore, 0) / picks.length / 10);
  const total = toTwo(roleFit + synergy + counter + meta);
  return { roleFit, synergy, counter, meta, total };
}

function buildState(): DraftStateResponse {
  const session = getActiveDraftSession();
  if (!session) {
    return {
      session: null,
      turnOrder: TURN_ORDER,
      actions: [],
      availableHeroes: getHeroes(),
      homeScore: { roleFit: 0, synergy: 0, counter: 0, meta: 0, total: 0 },
      awayScore: { roleFit: 0, synergy: 0, counter: 0, meta: 0, total: 0 }
    };
  }

  const actions = getDraftActions(session.id);
  const allHeroes = getHeroes();
  const usedHeroIds = new Set(actions.map((action) => action.heroId));
  const availableHeroes = allHeroes.filter((hero) => !usedHeroIds.has(hero.id));
  const homePickIds = actions
    .filter((action) => action.teamSide === "HOME" && action.actionType === "PICK")
    .map((action) => action.heroId);
  const awayPickIds = actions
    .filter((action) => action.teamSide === "AWAY" && action.actionType === "PICK")
    .map((action) => action.heroId);

  return {
    session,
    turnOrder: TURN_ORDER,
    actions,
    availableHeroes,
    homeScore: computeScore(session.homeTeamId, homePickIds, awayPickIds),
    awayScore: computeScore(session.awayTeamId, awayPickIds, homePickIds)
  };
}

export function getDraftState(): DraftStateResponse {
  return buildState();
}

export function startDraft(input: StartDraftRequest): DraftStateResponse {
  if (input.homeTeamId === input.awayTeamId) {
    throw new Error("Teams must be different.");
  }
  const homeTeam = getTeamById(input.homeTeamId);
  const awayTeam = getTeamById(input.awayTeamId);
  if (!homeTeam || !awayTeam) throw new Error("One or both teams not found.");
  clearDraftSessions();
  createDraftSession({
    homeTeamId: input.homeTeamId,
    awayTeamId: input.awayTeamId,
    maxTurns: TURN_ORDER.length
  });
  return buildState();
}

function applyAction(actionType: DraftActionType, body: DraftActionRequest): DraftStateResponse {
  const session = getActiveDraftSession();
  if (!session) throw new Error("No active draft session.");
  const currentTurn = TURN_ORDER.find((turn) => turn.turnNumber === session.currentTurn);
  if (!currentTurn) throw new Error("Draft already completed.");
  if (currentTurn.actionType !== actionType) {
    throw new Error(`Current turn expects ${currentTurn.actionType}.`);
  }

  const hero = getHeroes().find((item) => item.id === body.heroId);
  if (!hero) throw new Error("Hero not found.");
  const actions = getDraftActions(session.id);
  if (actions.some((item) => item.heroId === body.heroId)) {
    throw new Error("Hero already selected or banned.");
  }

  const teamId = currentTurn.teamSide === "HOME" ? session.homeTeamId : session.awayTeamId;
  addDraftAction({
    sessionId: session.id,
    actionType,
    teamId,
    teamSide: currentTurn.teamSide as DraftTeamSide,
    heroId: body.heroId,
    turnNumber: session.currentTurn
  });

  const nextTurn = session.currentTurn + 1;
  const nextStatus = nextTurn > session.maxTurns ? "COMPLETED" : undefined;
  updateDraftSessionState({
    sessionId: session.id,
    currentTurn: nextTurn,
    status: nextStatus
  });

  return buildState();
}

export function draftBan(body: DraftActionRequest): DraftStateResponse {
  return applyAction("BAN", body);
}

export function draftPick(body: DraftActionRequest): DraftStateResponse {
  return applyAction("PICK", body);
}

export function finalizeDraft(): DraftStateResponse {
  const session = getActiveDraftSession();
  if (!session) throw new Error("No active draft session.");
  const completed = getDraftSessionById(session.id);
  if (!completed) throw new Error("Draft session missing.");
  updateDraftSessionState({
    sessionId: completed.id,
    currentTurn: completed.maxTurns + 1,
    status: "COMPLETED"
  });
  return buildState();
}
