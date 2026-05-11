import type {
  AdvanceDayResponse,
  AdvanceWeekResponse,
  ApiRequest,
  ApiResponse,
  CareersResponse,
  CareerMutationResponse,
  CreateCareerRequest,
  CreateSeasonResponse,
  DeleteCareerRequest,
  DraftActionRequest,
  DraftStateResponse,
  GameStateResponse,
  HealthResponse,
  HeroesResponse,
  InboxResponse,
  LeagueFixturesResponse,
  LeagueSeasonResponse,
  LeagueStandingsResponse,
  LoadCareerRequest,
  MatchDetailResponse,
  MatchEventsResponse,
  MatchesResponse,
  PlayerProfileResponse,
  PlayersResponse,
  SignPlayerRequest,
  SignPlayerResponse,
  SimulateMatchRequest,
  SimulateMatchResponse,
  StartDraftRequest,
  SettingsResponse,
  TeamsResponse,
  TransferMarketResponse,
  UpdateSettingsRequest,
  WorldMutationResponse
} from "../../shared/api";
import { getDbPath, getCurrentCareer, seedOrResetWorld } from "../database/db";
import {
  createNewCareer,
  getCareers,
  loadExistingCareer,
  removeCareer
} from "../career/careerService";
import { triggerAutoSave } from "../career/saveManager";
import { getFixtures } from "../database/repositories/fixtureRepository";
import { getGameState } from "../database/repositories/gameStateRepository";
import { getHeroes } from "../database/repositories/heroRepository";
import { getCurrentSeason } from "../database/repositories/leagueRepository";
import {
  getMatchEvents,
  getMatches,
  getMatchWithDrafts
} from "../database/repositories/matchRepository";
import { getPlayerProfile, getPlayers } from "../database/repositories/playerRepository";
import { getStandings } from "../database/repositories/standingsRepository";
import { getTeams } from "../database/repositories/teamRepository";
import { loadInboxMessages, setInboxRead } from "../inbox/inboxService";
import { createSeason, getLeagueSeason } from "../league/leagueService";
import { advanceLeagueWeek } from "../league/weeklySimulation";
import { simulateAndPersistMatch } from "../match/matchSimulationService";
import { runDailySimulationTick } from "../simulation/dailySimulation";
import { loadSettings, saveSettings } from "../settings/settingsService";
import { getTransferMarket, signPlayer } from "../transfer/transferService";
import {
  draftBan,
  draftPick,
  finalizeDraft,
  getDraftState,
  startDraft
} from "../draft/draftService";

const allowedRoutes = new Set<string>([
  "GET:/health",
  "GET:/players",
  "GET:/teams",
  "GET:/heroes",
  "GET:/game-state",
  "GET:/matches",
  "GET:/league-season",
  "GET:/fixtures",
  "GET:/standings",
  "GET:/inbox",
  "GET:/transfer-market",
  "GET:/careers",
  "GET:/settings",
  "GET:/draft-state",
  "POST:/advance-day",
  "POST:/seed-world",
  "POST:/reset-world",
  "POST:/simulate-match",
  "POST:/create-season",
  "POST:/advance-week",
  "POST:/sign-player",
  "POST:/careers/create",
  "POST:/careers/load",
  "POST:/careers/delete",
  "POST:/settings/update",
  "POST:/draft/start",
  "POST:/draft/ban",
  "POST:/draft/pick",
  "POST:/draft/finalize"
]);

function isDynamicRoute(method: string, path: string) {
  if (method === "GET" && /^\/matches\/\d+(\/events)?$/.test(path)) return true;
  if (method === "POST" && /^\/inbox\/\d+\/read$/.test(path)) return true;
  if (method === "GET" && /^\/players\/\d+\/profile$/.test(path)) return true;
  return false;
}

function isRouteAllowed(method: string, path: string): boolean {
  return allowedRoutes.has(`${method}:${path}`) || isDynamicRoute(method, path);
}

function parseMatchIdFromPath(path: string): number | null {
  const match = /^\/matches\/(\d+)(\/events)?$/.exec(path);
  if (!match) return null;
  return Number(match[1]);
}

function parseInboxIdFromPath(path: string): number | null {
  const match = /^\/inbox\/(\d+)\/read$/.exec(path);
  if (!match) return null;
  return Number(match[1]);
}

function parsePlayerIdFromPath(path: string): number | null {
  const match = /^\/players\/(\d+)\/profile$/.exec(path);
  if (!match) return null;
  return Number(match[1]);
}

export async function handleApiRoute(request: ApiRequest): Promise<ApiResponse> {
  const { method, path, body } = request;

  if (!isRouteAllowed(method, path)) {
    return { status: 404, data: { error: `Route not found: ${method} ${path}` } };
  }

  try {
    if (method === "GET" && path === "/health") {
      const response: HealthResponse = {
        ok: true,
        service: "local-backend",
        databasePath: getDbPath(),
        timestamp: new Date().toISOString()
      };
      return { status: 200, data: response };
    }

    if (method === "GET" && path === "/careers") {
      const response: CareersResponse = {
        careers: getCareers(),
        activeCareer: getCurrentCareer()
      };
      return { status: 200, data: response };
    }

    if (method === "POST" && path === "/careers/create") {
      const payload = body as Partial<CreateCareerRequest> | undefined;
      if (!payload?.saveName || !payload?.managerName || !payload?.clubName) {
        return { status: 400, data: { error: "saveName, managerName and clubName are required." } };
      }
      const startingTeamId = Number(payload.startingTeamId ?? 1);
      const response: CareerMutationResponse = createNewCareer({
        saveName: payload.saveName,
        managerName: payload.managerName,
        clubName: payload.clubName,
        startingTeamId: Number.isInteger(startingTeamId) ? startingTeamId : 1
      });
      return { status: 200, data: response };
    }

    if (method === "POST" && path === "/careers/load") {
      const payload = body as Partial<LoadCareerRequest> | undefined;
      const saveId = Number(payload?.saveId);
      if (!Number.isInteger(saveId)) return { status: 400, data: { error: "saveId must be an integer." } };
      const response: CareerMutationResponse = loadExistingCareer(saveId);
      return { status: 200, data: response };
    }

    if (method === "POST" && path === "/careers/delete") {
      const payload = body as Partial<DeleteCareerRequest> | undefined;
      const saveId = Number(payload?.saveId);
      if (!Number.isInteger(saveId)) return { status: 400, data: { error: "saveId must be an integer." } };
      const response: CareerMutationResponse = removeCareer(saveId);
      return { status: 200, data: response };
    }

    if (method === "GET" && path === "/settings") {
      const response: SettingsResponse = { settings: loadSettings() };
      return { status: 200, data: response };
    }

    if (method === "POST" && path === "/settings/update") {
      const payload = (body ?? {}) as UpdateSettingsRequest;
      const response: SettingsResponse = { settings: saveSettings(payload) };
      return { status: 200, data: response };
    }

    if (method === "GET" && path === "/players") {
      const response: PlayersResponse = { players: getPlayers() };
      return { status: 200, data: response };
    }

    if (method === "GET" && /^\/players\/\d+\/profile$/.test(path)) {
      const playerId = parsePlayerIdFromPath(path);
      if (!playerId) return { status: 400, data: { error: "Invalid player id." } };
      const profile = getPlayerProfile(playerId);
      if (!profile) return { status: 404, data: { error: "Player not found." } };
      const response: PlayerProfileResponse = { profile };
      return { status: 200, data: response };
    }

    if (method === "GET" && path === "/teams") {
      const response: TeamsResponse = { teams: getTeams() };
      return { status: 200, data: response };
    }

    if (method === "GET" && path === "/heroes") {
      const response: HeroesResponse = { heroes: getHeroes() };
      return { status: 200, data: response };
    }

    if (method === "GET" && path === "/draft-state") {
      const response: DraftStateResponse = getDraftState();
      return { status: 200, data: response };
    }

    if (method === "POST" && path === "/draft/start") {
      const payload = body as Partial<StartDraftRequest> | undefined;
      const homeTeamId = Number(payload?.homeTeamId);
      const awayTeamId = Number(payload?.awayTeamId);
      if (!Number.isInteger(homeTeamId) || !Number.isInteger(awayTeamId)) {
        return { status: 400, data: { error: "homeTeamId and awayTeamId must be integers." } };
      }
      const response: DraftStateResponse = startDraft({ homeTeamId, awayTeamId });
      return { status: 200, data: response };
    }

    if (method === "POST" && path === "/draft/ban") {
      const payload = body as Partial<DraftActionRequest> | undefined;
      const heroId = Number(payload?.heroId);
      if (!Number.isInteger(heroId)) return { status: 400, data: { error: "heroId must be an integer." } };
      const response: DraftStateResponse = draftBan({ heroId });
      return { status: 200, data: response };
    }

    if (method === "POST" && path === "/draft/pick") {
      const payload = body as Partial<DraftActionRequest> | undefined;
      const heroId = Number(payload?.heroId);
      if (!Number.isInteger(heroId)) return { status: 400, data: { error: "heroId must be an integer." } };
      const response: DraftStateResponse = draftPick({ heroId });
      return { status: 200, data: response };
    }

    if (method === "POST" && path === "/draft/finalize") {
      const response: DraftStateResponse = finalizeDraft();
      return { status: 200, data: response };
    }

    if (method === "GET" && path === "/game-state") {
      const response: GameStateResponse = { gameState: getGameState() };
      return { status: 200, data: response };
    }

    if (method === "POST" && path === "/advance-day") {
      const nextState = runDailySimulationTick();
      if (loadSettings().autoSave) triggerAutoSave();
      const response: AdvanceDayResponse = {
        success: true,
        gameState: nextState,
        message: "Advanced one day and applied daily simulation."
      };
      return { status: 200, data: response };
    }

    if (method === "POST" && path === "/seed-world") {
      const response: WorldMutationResponse = seedOrResetWorld();
      return { status: 200, data: response };
    }

    if (method === "POST" && path === "/reset-world") {
      const response: WorldMutationResponse = seedOrResetWorld({ forceReset: true });
      return { status: 200, data: response };
    }

    if (method === "POST" && path === "/simulate-match") {
      const payload = body as Partial<SimulateMatchRequest> | undefined;
      const homeTeamId = Number(payload?.homeTeamId);
      const awayTeamId = Number(payload?.awayTeamId);
      if (!Number.isInteger(homeTeamId) || !Number.isInteger(awayTeamId)) {
        return { status: 400, data: { error: "homeTeamId and awayTeamId must be integers." } };
      }
      const response: SimulateMatchResponse = simulateAndPersistMatch({ homeTeamId, awayTeamId });
      if (loadSettings().autoSave) triggerAutoSave();
      return { status: 200, data: response };
    }

    if (method === "GET" && path === "/matches") {
      const response: MatchesResponse = getMatches();
      return { status: 200, data: response };
    }

    if (method === "GET" && /^\/matches\/\d+$/.test(path)) {
      const matchId = parseMatchIdFromPath(path);
      if (!matchId) return { status: 400, data: { error: "Invalid match id." } };
      const response = getMatchWithDrafts(matchId);
      if (!response) return { status: 404, data: { error: "Match not found." } };
      const typed: MatchDetailResponse = response;
      return { status: 200, data: typed };
    }

    if (method === "GET" && /^\/matches\/\d+\/events$/.test(path)) {
      const matchId = parseMatchIdFromPath(path);
      if (!matchId) return { status: 400, data: { error: "Invalid match id." } };
      const response: MatchEventsResponse = getMatchEvents(matchId);
      return { status: 200, data: response };
    }

    if (method === "POST" && path === "/create-season") {
      const response: CreateSeasonResponse = createSeason();
      return { status: 200, data: response };
    }

    if (method === "GET" && path === "/league-season") {
      const response: LeagueSeasonResponse = getLeagueSeason();
      return { status: 200, data: response };
    }

    if (method === "GET" && path === "/fixtures") {
      const season = getCurrentSeason();
      const response: LeagueFixturesResponse = { fixtures: season ? getFixtures(season.id) : [] };
      return { status: 200, data: response };
    }

    if (method === "GET" && path === "/standings") {
      const season = getCurrentSeason();
      const response: LeagueStandingsResponse = { standings: season ? getStandings(season.id) : [] };
      return { status: 200, data: response };
    }

    if (method === "POST" && path === "/advance-week") {
      const response: AdvanceWeekResponse = advanceLeagueWeek();
      if (loadSettings().autoSave) triggerAutoSave();
      return { status: 200, data: response };
    }

    if (method === "GET" && path === "/inbox") {
      const response: InboxResponse = { messages: loadInboxMessages() };
      return { status: 200, data: response };
    }

    if (method === "POST" && /^\/inbox\/\d+\/read$/.test(path)) {
      const messageId = parseInboxIdFromPath(path);
      if (!messageId) return { status: 400, data: { error: "Invalid inbox message id." } };
      setInboxRead(messageId);
      const response: InboxResponse = { messages: loadInboxMessages() };
      return { status: 200, data: response };
    }

    if (method === "GET" && path === "/transfer-market") {
      const response: TransferMarketResponse = getTransferMarket();
      return { status: 200, data: response };
    }

    if (method === "POST" && path === "/sign-player") {
      const payload = body as Partial<SignPlayerRequest> | undefined;
      const playerId = Number(payload?.playerId);
      if (!Number.isInteger(playerId)) return { status: 400, data: { error: "playerId must be an integer." } };
      const response: SignPlayerResponse = signPlayer(playerId);
      if (loadSettings().autoSave) triggerAutoSave();
      return { status: 200, data: response };
    }

    return { status: 405, data: { error: "Method not allowed." } };
  } catch (error) {
    return { status: 400, data: { error: (error as Error).message } };
  }
}
