import type {
  AdvanceDayResponse,
  AdvanceWeekResponse,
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
  SettingsResponse,
  SignPlayerRequest,
  SignPlayerResponse,
  SimulateMatchRequest,
  SimulateMatchResponse,
  StartDraftRequest,
  TeamsResponse,
  TransferMarketResponse,
  UpdateSettingsRequest,
  WorldMutationResponse
} from "@shared/api";

async function callApi<T>(
  method: "GET" | "POST",
  path:
    | "/health"
    | "/players"
    | "/teams"
    | "/heroes"
    | "/game-state"
    | "/advance-day"
    | "/seed-world"
    | "/reset-world"
    | "/simulate-match"
    | "/matches"
    | "/create-season"
    | "/league-season"
    | "/fixtures"
    | "/standings"
    | "/advance-week"
    | "/inbox"
    | "/transfer-market"
    | "/sign-player"
    | "/careers"
    | "/careers/create"
    | "/careers/load"
    | "/careers/delete"
    | "/settings"
    | "/settings/update"
    | "/draft-state"
    | "/draft/start"
    | "/draft/ban"
    | "/draft/pick"
    | "/draft/finalize"
    | `/players/${number}/profile`
    | `/matches/${number}`
    | `/matches/${number}/events`
    | `/inbox/${number}/read`,
  body?: unknown
): Promise<T> {
  if (!window.electronAPI?.apiRequest) {
    throw new Error(
      "Electron API bridge is unavailable. Start the app through Electron (not a plain browser tab)."
    );
  }

  const normalizedBody =
    body === undefined ? undefined : JSON.parse(JSON.stringify(body));

  const response = (await window.electronAPI.apiRequest({
    method,
    path,
    body: normalizedBody
  })) as ApiResponse<T | { error: string }>;

  if (response.status >= 400) {
    const errorMessage =
      typeof response.data === "object" &&
      response.data !== null &&
      "error" in response.data
        ? String(response.data.error)
        : "Request failed";
    throw new Error(errorMessage);
  }

  return response.data as T;
}

export function getHealth() {
  return callApi<HealthResponse>("GET", "/health");
}

export function getPlayers() {
  return callApi<PlayersResponse>("GET", "/players");
}

export function getPlayerProfile(playerId: number) {
  return callApi<PlayerProfileResponse>("GET", `/players/${playerId}/profile`);
}

export function getTeams() {
  return callApi<TeamsResponse>("GET", "/teams");
}

export function getHeroes() {
  return callApi<HeroesResponse>("GET", "/heroes");
}

export function getDraftState() {
  return callApi<DraftStateResponse>("GET", "/draft-state");
}

export function startDraft(payload: StartDraftRequest) {
  return callApi<DraftStateResponse>("POST", "/draft/start", payload);
}

export function draftBan(payload: DraftActionRequest) {
  return callApi<DraftStateResponse>("POST", "/draft/ban", payload);
}

export function draftPick(payload: DraftActionRequest) {
  return callApi<DraftStateResponse>("POST", "/draft/pick", payload);
}

export function finalizeDraft() {
  return callApi<DraftStateResponse>("POST", "/draft/finalize");
}

export function getGameState() {
  return callApi<GameStateResponse>("GET", "/game-state");
}

export function advanceDay() {
  return callApi<AdvanceDayResponse>("POST", "/advance-day");
}

export function seedWorld() {
  return callApi<WorldMutationResponse>("POST", "/seed-world");
}

export function resetWorld() {
  return callApi<WorldMutationResponse>("POST", "/reset-world");
}

export function simulateMatch(payload: SimulateMatchRequest) {
  return callApi<SimulateMatchResponse>("POST", "/simulate-match", payload);
}

export function getMatches() {
  return callApi<MatchesResponse>("GET", "/matches");
}

export function getMatch(matchId: number) {
  return callApi<MatchDetailResponse>("GET", `/matches/${matchId}`);
}

export function getMatchEvents(matchId: number) {
  return callApi<MatchEventsResponse>("GET", `/matches/${matchId}/events`);
}

export function createSeason() {
  return callApi<CreateSeasonResponse>("POST", "/create-season");
}

export function getLeagueSeason() {
  return callApi<LeagueSeasonResponse>("GET", "/league-season");
}

export function getFixtures() {
  return callApi<LeagueFixturesResponse>("GET", "/fixtures");
}

export function getStandings() {
  return callApi<LeagueStandingsResponse>("GET", "/standings");
}

export function advanceWeek() {
  return callApi<AdvanceWeekResponse>("POST", "/advance-week");
}

export function getInbox() {
  return callApi<InboxResponse>("GET", "/inbox");
}

export function markInboxRead(messageId: number) {
  return callApi<InboxResponse>("POST", `/inbox/${messageId}/read`);
}

export function getTransferMarket() {
  return callApi<TransferMarketResponse>("GET", "/transfer-market");
}

export function signPlayer(payload: SignPlayerRequest) {
  return callApi<SignPlayerResponse>("POST", "/sign-player", payload);
}

export function getCareers() {
  return callApi<CareersResponse>("GET", "/careers");
}

export function createCareer(payload: CreateCareerRequest) {
  return callApi<CareerMutationResponse>("POST", "/careers/create", payload);
}

export function loadCareer(payload: LoadCareerRequest) {
  return callApi<CareerMutationResponse>("POST", "/careers/load", payload);
}

export function deleteCareer(payload: DeleteCareerRequest) {
  return callApi<CareerMutationResponse>("POST", "/careers/delete", payload);
}

export function getSettings() {
  return callApi<SettingsResponse>("GET", "/settings");
}

export function updateSettings(payload: UpdateSettingsRequest) {
  return callApi<SettingsResponse>("POST", "/settings/update", payload);
}
