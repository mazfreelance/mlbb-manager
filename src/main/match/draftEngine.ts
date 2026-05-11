import type { Hero, Player, Team } from "../../shared/api";
import type { DraftSimulationResult, TeamDraftContext, TeamDraftOutcome } from "./matchTypes";

function randomFloat(min: number, max: number) {
  return Math.random() * (max - min) + min;
}

function average(numbers: number[]) {
  if (numbers.length === 0) return 0;
  return numbers.reduce((sum, value) => sum + value, 0) / numbers.length;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function getRoleCompatibility(teamPlayers: Player[], hero: Hero) {
  const playerRoles = new Set(teamPlayers.map((player) => player.role));

  const preferredByRole: Record<Player["role"], Hero["role"][]> = {
    EXP: ["Fighter", "Tank"],
    Jungle: ["Assassin", "Fighter"],
    Mid: ["Mage", "Assassin"],
    Gold: ["Marksman", "Mage"],
    Roam: ["Support", "Tank"]
  };

  let score = 0;
  for (const role of playerRoles) {
    if (preferredByRole[role].includes(hero.role)) {
      score += 1;
    }
  }
  return score;
}

function estimateTeamStrength(team: Team, players: Player[]) {
  const playerSkill = average(
    players.map((player) => (player.mechanics + player.macro) / 2)
  );
  return playerSkill + team.reputation * 0.35;
}

function selectBanHero(
  availableHeroes: Hero[],
  teamContext: TeamDraftContext,
  opponentContext: TeamDraftContext
) {
  const teamStrength = estimateTeamStrength(teamContext.team, teamContext.players);
  const opponentStrength = estimateTeamStrength(
    opponentContext.team,
    opponentContext.players
  );

  const scored = availableHeroes.map((hero) => {
    const threatFromMeta = hero.metaScore;
    const executionThreat = hero.difficulty * (opponentStrength >= teamStrength ? 1.2 : 0.9);
    const score = threatFromMeta + executionThreat + randomFloat(-4, 4);
    return { hero, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].hero;
}

function selectPickHero(
  availableHeroes: Hero[],
  teamContext: TeamDraftContext,
  currentTeamPicks: Hero[]
) {
  const teamStrength = estimateTeamStrength(teamContext.team, teamContext.players);
  const currentRoles = new Set(currentTeamPicks.map((pick) => pick.role));

  const scored = availableHeroes.map((hero) => {
    const compatibility = getRoleCompatibility(teamContext.players, hero);
    const fillsNewRole = currentRoles.has(hero.role) ? 0 : 1;

    const score =
      hero.metaScore * 0.8 +
      compatibility * 8 +
      fillsNewRole * 3 +
      teamStrength * 0.06 +
      randomFloat(-5, 5) -
      hero.difficulty * 0.9;

    return { hero, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].hero;
}

function calculateDraftScore(outcome: TeamDraftOutcome, teamPlayers: Player[]) {
  const picks = outcome.picks;
  const heroMetaScoreAverage = average(picks.map((hero) => hero.metaScore));
  const roleCoverageBonus = new Set(picks.map((hero) => hero.role)).size * 2.2;
  const comfortBonus = average(
    picks.map((hero) => getRoleCompatibility(teamPlayers, hero))
  ) * 2.1;
  const synergyBonus = clamp(average(picks.map((hero) => hero.metaScore)) / 18, 1, 6);
  const difficultyPenalty = average(picks.map((hero) => hero.difficulty)) * 1.15;

  const draftScore =
    heroMetaScoreAverage +
    roleCoverageBonus +
    comfortBonus +
    synergyBonus -
    difficultyPenalty;

  return Number(draftScore.toFixed(2));
}

export function runDraftSimulation(
  homeContext: TeamDraftContext,
  awayContext: TeamDraftContext,
  heroesPool: Hero[]
): DraftSimulationResult {
  const availableHeroes = [...heroesPool];
  const entries: DraftSimulationResult["entries"] = [];

  const home: TeamDraftOutcome = {
    teamId: homeContext.team.id,
    picks: [],
    bans: [],
    draftScore: 0
  };
  const away: TeamDraftOutcome = {
    teamId: awayContext.team.id,
    picks: [],
    bans: [],
    draftScore: 0
  };

  let pickOrder = 1;
  const removeFromPool = (heroId: number) => {
    const index = availableHeroes.findIndex((hero) => hero.id === heroId);
    if (index >= 0) {
      availableHeroes.splice(index, 1);
    }
  };

  for (let round = 0; round < 3; round += 1) {
    const homeBan = selectBanHero(availableHeroes, homeContext, awayContext);
    removeFromPool(homeBan.id);
    home.bans.push(homeBan);
    entries.push({
      teamId: home.teamId,
      heroId: homeBan.id,
      heroName: homeBan.name,
      isBan: true,
      pickOrder: pickOrder++
    });

    const awayBan = selectBanHero(availableHeroes, awayContext, homeContext);
    removeFromPool(awayBan.id);
    away.bans.push(awayBan);
    entries.push({
      teamId: away.teamId,
      heroId: awayBan.id,
      heroName: awayBan.name,
      isBan: true,
      pickOrder: pickOrder++
    });
  }

  for (let round = 0; round < 5; round += 1) {
    const homePick = selectPickHero(availableHeroes, homeContext, home.picks);
    removeFromPool(homePick.id);
    home.picks.push(homePick);
    entries.push({
      teamId: home.teamId,
      heroId: homePick.id,
      heroName: homePick.name,
      isBan: false,
      pickOrder: pickOrder++
    });

    const awayPick = selectPickHero(availableHeroes, awayContext, away.picks);
    removeFromPool(awayPick.id);
    away.picks.push(awayPick);
    entries.push({
      teamId: away.teamId,
      heroId: awayPick.id,
      heroName: awayPick.name,
      isBan: false,
      pickOrder: pickOrder++
    });
  }

  home.draftScore = calculateDraftScore(home, homeContext.players);
  away.draftScore = calculateDraftScore(away, awayContext.players);

  return { entries, home, away };
}
