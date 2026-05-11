import type { Hero, MatchDraftEntry, MatchEvent, MatchResult, Player, Team } from "../../shared/api";

export interface TeamDraftContext {
  team: Team;
  players: Player[];
}

export interface TeamDraftOutcome {
  teamId: number;
  picks: Hero[];
  bans: Hero[];
  draftScore: number;
}

export interface DraftSimulationResult {
  entries: MatchDraftEntry[];
  home: TeamDraftOutcome;
  away: TeamDraftOutcome;
}

export interface TeamPowerBreakdown {
  teamId: number;
  averagePlayerSkill: number;
  moraleBonus: number;
  draftScore: number;
  randomFactor: number;
  teamPower: number;
}

export interface MatchSimulationResult {
  winnerTeamId: number;
  homeScore: number;
  awayScore: number;
  durationMinutes: number;
  draftScoreHome: number;
  draftScoreAway: number;
  homePower: TeamPowerBreakdown;
  awayPower: TeamPowerBreakdown;
}

export interface PersistedMatchBundle {
  match: MatchResult;
  events: MatchEvent[];
  drafts: MatchDraftEntry[];
}
