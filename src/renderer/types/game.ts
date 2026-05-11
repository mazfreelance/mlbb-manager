export interface DashboardData {
  clubName: string;
  currentSeason: string;
  teamMorale: number;
  nextMatch: string;
  leaguePosition: number;
}

export interface BackendStatus {
  health: "unknown" | "ok" | "error";
  databasePath: string;
  lastMessage: string;
}

export interface WorldSummary {
  totalPlayers: number;
  totalTeams: number;
  totalHeroes: number;
  currentDay: number;
  currentSeason: string;
  currentWeek: number;
}
