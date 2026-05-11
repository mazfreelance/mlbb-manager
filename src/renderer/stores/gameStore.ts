import { defineStore } from "pinia";
import type {
  GameState as WorldGameState,
  Hero,
  InboxMessage,
  DraftScoreBreakdown,
  DraftSession,
  DraftSessionAction,
  DraftTurn,
  LeagueFixture,
  LeagueSeason,
  LeagueStanding,
  MatchDetailResponse,
  MatchEvent,
  MatchResult,
  PlayerProfile,
  Player,
  SimulateMatchResponse,
  Team,
  TransferMarketPlayer
} from "@shared/api";
import { USER_TEAM_ID } from "@shared/constants";
import type { BackendStatus, DashboardData } from "@/types/game";
import {
  advanceDay as advanceDayRequest,
  advanceWeek as advanceWeekRequest,
  createSeason as createSeasonRequest,
  draftBan as draftBanRequest,
  draftPick as draftPickRequest,
  finalizeDraft as finalizeDraftRequest,
  getDraftState as getDraftStateRequest,
  getFixtures as getFixturesRequest,
  getGameState as getGameStateRequest,
  getHealth,
  getHeroes as getHeroesRequest,
  getInbox as getInboxRequest,
  getLeagueSeason as getLeagueSeasonRequest,
  getMatch as getMatchRequest,
  getMatchEvents as getMatchEventsRequest,
  getMatches as getMatchesRequest,
  getPlayerProfile as getPlayerProfileRequest,
  getPlayers as getPlayersRequest,
  getStandings as getStandingsRequest,
  getTeams as getTeamsRequest,
  getTransferMarket as getTransferMarketRequest,
  markInboxRead as markInboxReadRequest,
  resetWorld as resetWorldRequest,
  seedWorld as seedWorldRequest,
  signPlayer as signPlayerRequest,
  startDraft as startDraftRequest,
  simulateMatch as simulateMatchRequest
} from "@/services/apiClient";

interface GameStoreState {
  dashboard: DashboardData;
  players: Player[];
  teams: Team[];
  heroes: Hero[];
  gameState: WorldGameState | null;
  matches: MatchResult[];
  latestMatch: SimulateMatchResponse | null;
  selectedMatchDetail: MatchDetailResponse | null;
  selectedMatchEvents: MatchEvent[];
  leagueSeason: LeagueSeason | null;
  fixtures: LeagueFixture[];
  standings: LeagueStanding[];
  inbox: InboxMessage[];
  transferMarket: TransferMarketPlayer[];
  draftSession: DraftSession | null;
  draftActions: DraftSessionAction[];
  draftTurnOrder: DraftTurn[];
  draftAvailableHeroes: Hero[];
  draftScores: {
    home: DraftScoreBreakdown;
    away: DraftScoreBreakdown;
  };
  selectedPlayerProfile: PlayerProfile | null;
  selectedProfilePlayerId: number | null;
  backend: BackendStatus;
  loading: {
    players: boolean;
    teams: boolean;
    heroes: boolean;
    gameState: boolean;
    advancingDay: boolean;
    simulatingMatch: boolean;
    matches: boolean;
    matchEvents: boolean;
    season: boolean;
    fixtures: boolean;
    standings: boolean;
    inbox: boolean;
    transferMarket: boolean;
    advancingWeek: boolean;
    signingPlayer: boolean;
    draft: boolean;
    playerProfile: boolean;
  };
}

export const useGameStore = defineStore("game", {
  state: (): GameStoreState => ({
    dashboard: {
      clubName: "Mythical Phoenix",
      currentSeason: "Season 1 - 2026",
      teamMorale: 78,
      nextMatch: "vs Aurora Titans - Week 3",
      leaguePosition: 4
    },
    players: [],
    teams: [],
    heroes: [],
    gameState: null,
    matches: [],
    latestMatch: null,
    selectedMatchDetail: null,
    selectedMatchEvents: [],
    leagueSeason: null,
    fixtures: [],
    standings: [],
    inbox: [],
    transferMarket: [],
    draftSession: null,
    draftActions: [],
    draftTurnOrder: [],
    draftAvailableHeroes: [],
    draftScores: {
      home: { roleFit: 0, synergy: 0, counter: 0, meta: 0, total: 0 },
      away: { roleFit: 0, synergy: 0, counter: 0, meta: 0, total: 0 }
    },
    selectedPlayerProfile: null,
    selectedProfilePlayerId: null,
    backend: {
      health: "unknown",
      databasePath: "",
      lastMessage: "No backend action yet."
    },
    loading: {
      players: false,
      teams: false,
      heroes: false,
      gameState: false,
      advancingDay: false,
      simulatingMatch: false,
      matches: false,
      matchEvents: false,
      season: false,
      fixtures: false,
      standings: false,
      inbox: false,
      transferMarket: false,
      advancingWeek: false,
      signingPlayer: false
      ,
      draft: false,
      playerProfile: false
    }
  }),
  getters: {
    moraleStatus: (state): string => {
      if (state.dashboard.teamMorale >= 80) return "Excellent";
      if (state.dashboard.teamMorale >= 60) return "Good";
      if (state.dashboard.teamMorale >= 40) return "Average";
      return "Low";
    },
    playerCount: (state) => state.players.length,
    teamCount: (state) => state.teams.length,
    heroCount: (state) => state.heroes.length,
    matchCount: (state) => state.matches.length,
    currentDay: (state) => state.gameState?.currentDay ?? 1,
    currentWeek: (state) =>
      state.leagueSeason?.currentWeek ?? state.gameState?.currentWeek ?? 1,
    currentSeason: (state) =>
      state.gameState?.currentSeason ?? state.dashboard.currentSeason,
    unreadInboxCount: (state) => state.inbox.filter((msg) => !msg.isRead).length,
    userTeam: (state) => state.teams.find((team) => team.id === USER_TEAM_ID) ?? null,
    userTeamPlayers: (state) =>
      state.players.filter((player) => player.teamId === USER_TEAM_ID),
    weeklyFixtures: (state) => {
      if (!state.leagueSeason) return [];
      return state.fixtures.filter(
        (fixture) => fixture.week === state.leagueSeason?.currentWeek
      );
    },
    currentDraftTurn: (state) =>
      state.draftSession
        ? state.draftTurnOrder.find(
            (turn) => turn.turnNumber === state.draftSession?.currentTurn
          ) ?? null
        : null
  },
  actions: {
    async checkBackendHealth() {
      const result = await getHealth();
      this.backend.health = result.ok ? "ok" : "error";
      this.backend.databasePath = result.databasePath;
      this.backend.lastMessage = `Backend healthy at ${new Date(result.timestamp).toLocaleTimeString()}`;
    },
    async fetchPlayers() {
      this.loading.players = true;
      try {
        const result = await getPlayersRequest();
        this.players = result.players;
      } finally {
        this.loading.players = false;
      }
    },
    async fetchTeams() {
      this.loading.teams = true;
      try {
        const result = await getTeamsRequest();
        this.teams = result.teams;
        const userTeam = result.teams.find((team) => team.id === USER_TEAM_ID);
        if (userTeam) {
          this.dashboard.clubName = userTeam.name;
          this.dashboard.teamMorale = userTeam.morale;
        }
      } finally {
        this.loading.teams = false;
      }
    },
    async fetchHeroes() {
      this.loading.heroes = true;
      try {
        const result = await getHeroesRequest();
        this.heroes = result.heroes;
      } finally {
        this.loading.heroes = false;
      }
    },
    async fetchGameState() {
      this.loading.gameState = true;
      try {
        const result = await getGameStateRequest();
        this.gameState = result.gameState;
        this.dashboard.currentSeason = result.gameState.currentSeason;
      } finally {
        this.loading.gameState = false;
      }
    },
    async loadWorldData() {
      await Promise.all([
        this.fetchPlayers(),
        this.fetchTeams(),
        this.fetchHeroes(),
        this.fetchGameState()
      ]);
    },
    async seedWorld() {
      const result = await seedWorldRequest();
      this.backend.lastMessage = result.message;
      await this.initializeWorld();
    },
    async resetWorld() {
      const result = await resetWorldRequest();
      this.backend.lastMessage = result.message;
      await this.initializeWorld();
    },
    async advanceDay() {
      this.loading.advancingDay = true;
      try {
        const result = await advanceDayRequest();
        this.gameState = result.gameState;
        this.dashboard.currentSeason = result.gameState.currentSeason;
        this.backend.lastMessage = result.message;
        await Promise.all([this.fetchPlayers(), this.fetchTeams()]);
      } finally {
        this.loading.advancingDay = false;
      }
    },
    async loadMatches() {
      this.loading.matches = true;
      try {
        const result = await getMatchesRequest();
        this.matches = result.matches;
      } finally {
        this.loading.matches = false;
      }
    },
    async simulateMatch(homeTeamId: number, awayTeamId: number) {
      this.loading.simulatingMatch = true;
      try {
        const result = await simulateMatchRequest({ homeTeamId, awayTeamId });
        this.latestMatch = result;
        this.backend.lastMessage = `Match #${result.matchId} simulated successfully.`;
        await Promise.all([this.loadMatches(), this.loadMatchEvents(result.matchId)]);
      } finally {
        this.loading.simulatingMatch = false;
      }
    },
    async loadMatchEvents(matchId: number) {
      this.loading.matchEvents = true;
      try {
        const eventsResult = await getMatchEventsRequest(matchId);
        this.selectedMatchEvents = eventsResult.events;
        this.selectedMatchDetail = await getMatchRequest(matchId);
      } finally {
        this.loading.matchEvents = false;
      }
    },
    async createSeason() {
      this.loading.season = true;
      try {
        const result = await createSeasonRequest();
        this.leagueSeason = result.season;
        this.backend.lastMessage = result.message;
        await Promise.all([this.loadFixtures(), this.loadStandings()]);
      } finally {
        this.loading.season = false;
      }
    },
    async loadLeagueSeason() {
      this.loading.season = true;
      try {
        const result = await getLeagueSeasonRequest();
        this.leagueSeason = result.season;
      } finally {
        this.loading.season = false;
      }
    },
    async loadFixtures() {
      this.loading.fixtures = true;
      try {
        const result = await getFixturesRequest();
        this.fixtures = result.fixtures;
      } finally {
        this.loading.fixtures = false;
      }
    },
    async loadStandings() {
      this.loading.standings = true;
      try {
        const result = await getStandingsRequest();
        this.standings = result.standings;
      } finally {
        this.loading.standings = false;
      }
    },
    async advanceWeek() {
      this.loading.advancingWeek = true;
      try {
        const result = await advanceWeekRequest();
        this.leagueSeason = result.season;
        this.backend.lastMessage = result.message;
        await Promise.all([
          this.loadFixtures(),
          this.loadStandings(),
          this.loadMatches(),
          this.loadInbox(),
          this.fetchTeams()
        ]);
      } finally {
        this.loading.advancingWeek = false;
      }
    },
    async loadInbox() {
      this.loading.inbox = true;
      try {
        const result = await getInboxRequest();
        this.inbox = result.messages;
      } finally {
        this.loading.inbox = false;
      }
    },
    async markInboxAsRead(messageId: number) {
      const result = await markInboxReadRequest(messageId);
      this.inbox = result.messages;
    },
    async loadTransferMarket() {
      this.loading.transferMarket = true;
      try {
        const result = await getTransferMarketRequest();
        this.transferMarket = result.players;
      } finally {
        this.loading.transferMarket = false;
      }
    },
    async signPlayer(playerId: number) {
      this.loading.signingPlayer = true;
      try {
        const result = await signPlayerRequest({ playerId });
        this.backend.lastMessage = result.message;
        await Promise.all([
          this.fetchPlayers(),
          this.fetchTeams(),
          this.loadTransferMarket(),
          this.loadInbox()
        ]);
      } finally {
        this.loading.signingPlayer = false;
      }
    },
    async initializeWorld() {
      await this.checkBackendHealth();
      await this.loadWorldData();
      await Promise.all([
        this.loadMatches(),
        this.loadLeagueSeason(),
        this.loadFixtures(),
        this.loadStandings(),
        this.loadInbox(),
        this.loadTransferMarket(),
        this.loadDraftState()
      ]);
    },
    async loadDraftState() {
      this.loading.draft = true;
      try {
        const result = await getDraftStateRequest();
        this.draftSession = result.session;
        this.draftActions = result.actions;
        this.draftTurnOrder = result.turnOrder;
        this.draftAvailableHeroes = result.availableHeroes;
        this.draftScores.home = result.homeScore;
        this.draftScores.away = result.awayScore;
      } finally {
        this.loading.draft = false;
      }
    },
    async startDraft(homeTeamId: number, awayTeamId: number) {
      this.loading.draft = true;
      try {
        const result = await startDraftRequest({ homeTeamId, awayTeamId });
        this.draftSession = result.session;
        this.draftActions = result.actions;
        this.draftTurnOrder = result.turnOrder;
        this.draftAvailableHeroes = result.availableHeroes;
        this.draftScores.home = result.homeScore;
        this.draftScores.away = result.awayScore;
      } finally {
        this.loading.draft = false;
      }
    },
    async draftBan(heroId: number) {
      this.loading.draft = true;
      try {
        const result = await draftBanRequest({ heroId });
        this.draftSession = result.session;
        this.draftActions = result.actions;
        this.draftAvailableHeroes = result.availableHeroes;
        this.draftScores.home = result.homeScore;
        this.draftScores.away = result.awayScore;
      } finally {
        this.loading.draft = false;
      }
    },
    async draftPick(heroId: number) {
      this.loading.draft = true;
      try {
        const result = await draftPickRequest({ heroId });
        this.draftSession = result.session;
        this.draftActions = result.actions;
        this.draftAvailableHeroes = result.availableHeroes;
        this.draftScores.home = result.homeScore;
        this.draftScores.away = result.awayScore;
      } finally {
        this.loading.draft = false;
      }
    },
    async finalizeDraft() {
      this.loading.draft = true;
      try {
        const result = await finalizeDraftRequest();
        this.draftSession = result.session;
        this.draftActions = result.actions;
        this.draftAvailableHeroes = result.availableHeroes;
        this.draftScores.home = result.homeScore;
        this.draftScores.away = result.awayScore;
      } finally {
        this.loading.draft = false;
      }
    },
    async openPlayerProfile(playerId: number) {
      this.loading.playerProfile = true;
      this.selectedProfilePlayerId = playerId;
      try {
        const result = await getPlayerProfileRequest(playerId);
        this.selectedPlayerProfile = result.profile;
      } finally {
        this.loading.playerProfile = false;
      }
    },
    closePlayerProfile() {
      this.selectedProfilePlayerId = null;
      this.selectedPlayerProfile = null;
    }
  }
});
