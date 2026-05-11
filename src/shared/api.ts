export type ApiMethod = "GET" | "POST";

export type ApiPath =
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
  | `/inbox/${number}/read`;

export interface ApiRequest {
  method: ApiMethod;
  path: ApiPath;
  body?: unknown;
}

export interface ApiResponse<T = unknown> {
  status: number;
  data: T;
}

export type PlayerRole = "EXP" | "Jungle" | "Mid" | "Gold" | "Roam";
export type HeroRole = "Fighter" | "Tank" | "Assassin" | "Mage" | "Marksman" | "Support";

export interface HealthResponse {
  ok: true;
  service: "local-backend";
  databasePath: string;
  timestamp: string;
}

export interface Player {
  id: number;
  name: string;
  role: PlayerRole;
  age: number;
  nationality: string;
  mechanics: number;
  macro: number;
  heroPool: number;
  morale: number;
  potential: number;
  salary: number;
  teamId: number | null;
}

export interface PlayersResponse {
  players: Player[];
}

export interface PlayerProfile {
  player: Player;
  recentForm: number[];
  overall: number;
}

export interface PlayerProfileResponse {
  profile: PlayerProfile;
}

export interface Team {
  id: number;
  name: string;
  region: string;
  reputation: number;
  budget: number;
  morale: number;
}

export interface TeamsResponse {
  teams: Team[];
}

export interface Hero {
  id: number;
  name: string;
  role: HeroRole;
  metaScore: number;
  difficulty: number;
  imageUrl: string | null;
}

export interface HeroesResponse {
  heroes: Hero[];
}

export interface GameState {
  id: number;
  currentDay: number;
  currentSeason: string;
  currentWeek: number;
}

export interface GameStateResponse {
  gameState: GameState;
}

export interface AdvanceDayResponse {
  success: true;
  gameState: GameState;
  message: string;
}

export interface WorldMutationResponse {
  success: true;
  counts: {
    players: number;
    teams: number;
    heroes: number;
  };
  message: string;
}

export interface SimulateMatchRequest {
  homeTeamId: number;
  awayTeamId: number;
}

export interface MatchDraftEntry {
  teamId: number;
  heroId: number;
  heroName: string;
  isBan: boolean;
  pickOrder: number;
}

export type MatchEventType =
  | "KILL"
  | "TURTLE"
  | "LORD"
  | "TEAMFIGHT"
  | "TOWER"
  | "COMEBACK"
  | "VICTORY";

export interface MatchEvent {
  id: number;
  matchId: number;
  minute: number;
  eventType: MatchEventType;
  description: string;
  teamId: number | null;
}

export interface MatchResult {
  id: number;
  homeTeamId: number;
  awayTeamId: number;
  winnerTeamId: number;
  homeScore: number;
  awayScore: number;
  durationMinutes: number;
  matchDate: string;
  draftScoreHome: number;
  draftScoreAway: number;
  createdAt: string;
}

export interface SimulateMatchResponse {
  matchId: number;
  winnerTeamId: number;
  homeScore: number;
  awayScore: number;
  durationMinutes: number;
  timeline: MatchEvent[];
  draftSummary: {
    homeDraftScore: number;
    awayDraftScore: number;
    picks: MatchDraftEntry[];
    bans: MatchDraftEntry[];
  };
}

export interface MatchesResponse {
  matches: MatchResult[];
}

export interface MatchDetailResponse {
  match: MatchResult;
  drafts: MatchDraftEntry[];
}

export interface MatchEventsResponse {
  events: MatchEvent[];
}

export type LeagueSeasonStatus = "PRESEASON" | "ACTIVE" | "COMPLETED";

export interface LeagueSeason {
  id: number;
  name: string;
  seasonNumber: number;
  currentWeek: number;
  status: LeagueSeasonStatus;
  createdAt: string;
}

export interface LeagueSeasonResponse {
  season: LeagueSeason | null;
}

export interface LeagueFixture {
  id: number;
  seasonId: number;
  week: number;
  homeTeamId: number;
  awayTeamId: number;
  matchId: number | null;
  status: "PENDING" | "COMPLETED";
}

export interface LeagueFixturesResponse {
  fixtures: LeagueFixture[];
}

export interface LeagueStanding {
  id: number;
  seasonId: number;
  teamId: number;
  played: number;
  wins: number;
  losses: number;
  points: number;
  form: string[];
}

export interface LeagueStandingsResponse {
  standings: LeagueStanding[];
}

export interface CreateSeasonResponse {
  success: true;
  season: LeagueSeason;
  fixturesCount: number;
  message: string;
}

export interface AdvanceWeekResponse {
  success: true;
  season: LeagueSeason;
  simulatedMatches: number;
  completed: boolean;
  message: string;
}

export type InboxMessageType =
  | "MATCH"
  | "PLAYER"
  | "FINANCE"
  | "TRANSFER"
  | "SYSTEM";

export interface InboxMessage {
  id: number;
  title: string;
  message: string;
  type: InboxMessageType;
  isRead: boolean;
  createdDay: number;
}

export interface InboxResponse {
  messages: InboxMessage[];
}

export interface TransferRecord {
  id: number;
  playerId: number;
  fromTeamId: number | null;
  toTeamId: number;
  transferFee: number;
  salary: number;
  status: "PENDING" | "COMPLETED";
  createdDay: number;
}

export interface TransferMarketPlayer extends Player {}

export interface TransferMarketResponse {
  players: TransferMarketPlayer[];
}

export interface SignPlayerRequest {
  playerId: number;
}

export interface SignPlayerResponse {
  success: true;
  transfer: TransferRecord;
  teamBudgetAfter: number;
  message: string;
}

export interface CareerSave {
  id: number;
  saveName: string;
  clubName: string;
  currentSeason: string;
  currentWeek: number;
  createdAt: string;
  updatedAt: string;
  dbPath: string;
}

export interface CareersResponse {
  careers: CareerSave[];
  activeCareer: CareerSave | null;
}

export interface CreateCareerRequest {
  saveName: string;
  managerName: string;
  clubName: string;
  startingTeamId: number;
}

export interface LoadCareerRequest {
  saveId: number;
}

export interface DeleteCareerRequest {
  saveId: number;
}

export interface CareerMutationResponse {
  success: true;
  career?: CareerSave;
  careers?: CareerSave[];
  activeCareer: CareerSave | null;
}

export interface SettingsData {
  compactMode: boolean;
  autoSave: boolean;
  managerName: string;
}

export interface SettingsResponse {
  settings: SettingsData;
}

export interface UpdateSettingsRequest {
  compactMode?: boolean;
  autoSave?: boolean;
  managerName?: string;
}

export type DraftActionType = "BAN" | "PICK";
export type DraftTeamSide = "HOME" | "AWAY";
export type DraftSessionStatus = "IDLE" | "ACTIVE" | "COMPLETED";

export interface DraftSessionAction {
  id: number;
  sessionId: number;
  actionType: DraftActionType;
  teamId: number;
  teamSide: DraftTeamSide;
  heroId: number;
  turnNumber: number;
  createdAt: string;
}

export interface DraftTurn {
  turnNumber: number;
  actionType: DraftActionType;
  teamSide: DraftTeamSide;
}

export interface DraftScoreBreakdown {
  roleFit: number;
  synergy: number;
  counter: number;
  meta: number;
  total: number;
}

export interface DraftSession {
  id: number;
  homeTeamId: number;
  awayTeamId: number;
  status: DraftSessionStatus;
  currentTurn: number;
  maxTurns: number;
  createdAt: string;
  updatedAt: string;
}

export interface DraftStateResponse {
  session: DraftSession | null;
  turnOrder: DraftTurn[];
  actions: DraftSessionAction[];
  availableHeroes: Hero[];
  homeScore: DraftScoreBreakdown;
  awayScore: DraftScoreBreakdown;
}

export interface StartDraftRequest {
  homeTeamId: number;
  awayTeamId: number;
}

export interface DraftActionRequest {
  heroId: number;
}
