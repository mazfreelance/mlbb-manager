import type { LeagueFixture, Team } from "../../shared/api";

interface TeamSlot {
  id: number;
}

export function generateRoundRobinFixtures(
  seasonId: number,
  teams: Team[]
): Array<Omit<LeagueFixture, "id">> {
  const slots: TeamSlot[] = teams.map((team) => ({ id: team.id }));
  if (slots.length % 2 !== 0) {
    throw new Error("Round-robin generator requires an even number of teams.");
  }

  const rounds = slots.length - 1;
  const half = slots.length / 2;
  const rotation = [...slots];
  const fixtures: Array<Omit<LeagueFixture, "id">> = [];

  for (let round = 0; round < rounds; round += 1) {
    for (let i = 0; i < half; i += 1) {
      const home = rotation[i];
      const away = rotation[rotation.length - 1 - i];

      // Alternate home/away to reduce fixed-side bias.
      const isEvenRound = round % 2 === 0;
      fixtures.push({
        seasonId,
        week: round + 1,
        homeTeamId: isEvenRound ? home.id : away.id,
        awayTeamId: isEvenRound ? away.id : home.id,
        matchId: null,
        status: "PENDING"
      });
    }

    // Circle method rotation (first team fixed).
    const fixed = rotation[0];
    const rest = rotation.slice(1);
    rest.unshift(rest.pop() as TeamSlot);
    rotation.splice(0, rotation.length, fixed, ...rest);
  }

  return fixtures;
}
