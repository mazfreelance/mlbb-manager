<template>
  <section class="space-y-5">
    <article class="hud-panel relative overflow-hidden rounded-2xl p-6">
      <div class="absolute -right-12 -top-12 h-40 w-40 rounded-full bg-cyan-400/15 blur-3xl" />
      <PageTitle title="Manager Home" eyebrow="Club Control Center" />
      <div class="grid gap-3 md:grid-cols-3">
        <div>
          <p class="text-sm text-slate-300">{{ dashboard.clubName }} · {{ currentSeason }}</p>
          <p class="mt-1 text-xs uppercase tracking-wide text-slate-400">League Position #{{ leaguePosition }}</p>
          <p class="text-xs text-slate-300">Next Match: {{ nextMatchLabel }}</p>
          <p class="mt-2 text-xs font-semibold text-amber-300">Form: {{ teamForm }}</p>
        </div>
        <StatCard label="Current Week" :value="currentWeek" />
        <StatCard label="Advance" value="Ready"><template #default /></StatCard>
      </div>
      <div class="mt-4">
        <PrimaryButton :disabled="loading.advancingWeek" @click="advanceWeek">{{ loading.advancingWeek ? 'Advancing...' : 'Advance Week' }}</PrimaryButton>
      </div>
    </article>

    <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      <StatCard label="Team Morale" :value="`${Math.round(dashboard.teamMorale)}%`" :hint="moraleStatus" />
      <StatCard label="Club Budget" :value="`$${Math.round(userTeam?.budget ?? 0).toLocaleString()}`" hint="Financial Health" />
      <StatCard label="Squad Rating" :value="squadRating" hint="Overall" />
      <StatCard label="Fan Support" :value="fanSupport" />
      <StatCard label="Board Confidence" :value="boardConfidence" />
      <StatCard label="Next Match" :value="nextMatchLabel" />
    </div>

    <div class="grid gap-4 xl:grid-cols-3">
      <SectionPanel title="Next Match Preview">
        <p class="text-sm text-slate-200">Opponent Strength: {{ opponentStrength }}</p>
        <p class="mt-2 text-xs text-slate-300">Suggested Focus: {{ tacticalFocus }}</p>
      </SectionPanel>
      <SectionPanel title="Squad Overview">
        <PlayerCard v-if="bestPlayer" :player="bestPlayer" />
        <p class="mt-2 text-xs text-amber-300">Weakest Role Warning: {{ weakestRole }}</p>
      </SectionPanel>
      <SectionPanel title="Inbox & League Snapshot">
        <p class="text-xs text-slate-300">Unread Inbox: {{ unreadInboxCount }}</p>
        <p class="text-xs text-slate-300">Transfer Rumours: {{ transferMarket.length }}</p>
        <p class="text-xs text-slate-300">League Teams: {{ teamCount }}</p>
      </SectionPanel>
    </div>

    <div class="grid gap-4 xl:grid-cols-2">
      <SectionPanel title="Recent Results Timeline">
        <ul class="space-y-2 text-xs text-slate-200">
          <li v-for="match in matches.slice(0, 5)" :key="match.id">#{{ match.id }} {{ getTeamName(match.homeTeamId) }} {{ match.homeScore }}-{{ match.awayScore }} {{ getTeamName(match.awayTeamId) }}</li>
        </ul>
      </SectionPanel>
      <SectionPanel title="Upcoming Fixtures">
        <FixtureCard v-for="fixture in weeklyFixtures.slice(0, 4)" :key="fixture.id" :home="getTeamName(fixture.homeTeamId)" :away="getTeamName(fixture.awayTeamId)" :week="fixture.week" :status="fixture.status" />
      </SectionPanel>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { storeToRefs } from "pinia";
import { USER_TEAM_ID } from "@shared/constants";
import { useGameStore } from "@/stores/gameStore";
import PageTitle from "@/components/ui/PageTitle.vue";
import StatCard from "@/components/ui/StatCard.vue";
import SectionPanel from "@/components/ui/SectionPanel.vue";
import PrimaryButton from "@/components/ui/PrimaryButton.vue";
import PlayerCard from "@/components/ui/PlayerCard.vue";
import FixtureCard from "@/components/ui/FixtureCard.vue";

const gameStore = useGameStore();
const { dashboard, moraleStatus, currentSeason, currentWeek, loading, userTeamPlayers, userTeam, transferMarket, teamCount, unreadInboxCount, matches, teams, weeklyFixtures, standings } = storeToRefs(gameStore);

const bestPlayer = computed(() => [...userTeamPlayers.value].sort((a, b) => b.mechanics + b.macro - (a.mechanics + a.macro))[0]);
const squadRating = computed(() => bestPlayer.value ? Math.round((bestPlayer.value.mechanics + bestPlayer.value.macro + bestPlayer.value.potential) / 3) : 0);
const fanSupport = computed(() => `${Math.min(96, Math.max(40, Math.round((userTeam.value?.reputation ?? 50) + 20)))}%`);
const boardConfidence = computed(() => `${Math.min(95, Math.max(45, Math.round((userTeam.value?.morale ?? 50) + 15)))}%`);
const weakestRole = computed(() => {
  const roles = ["EXP", "Jungle", "Mid", "Gold", "Roam"];
  const missing = roles.find((role) => !userTeamPlayers.value.some((p) => p.role === role));
  return missing ?? "No critical gaps";
});
const userStanding = computed(() => standings.value.find((row) => row.teamId === USER_TEAM_ID));
const teamForm = computed(() => userStanding.value?.form?.join(" ") || "N/A");
const leaguePosition = computed(() => {
  const index = standings.value.findIndex((row) => row.teamId === USER_TEAM_ID);
  return index >= 0 ? index + 1 : "-";
});
const nextFixture = computed(() => weeklyFixtures.value.find((fixture) => fixture.homeTeamId === USER_TEAM_ID || fixture.awayTeamId === USER_TEAM_ID));
const opponentTeamId = computed(() => {
  if (!nextFixture.value) return null;
  return nextFixture.value.homeTeamId === USER_TEAM_ID ? nextFixture.value.awayTeamId : nextFixture.value.homeTeamId;
});
const opponent = computed(() => teams.value.find((team) => team.id === opponentTeamId.value) ?? null);
const nextMatchLabel = computed(() => {
  if (!nextFixture.value || !opponent.value) return "No scheduled match";
  return `vs ${opponent.value.name} - Week ${nextFixture.value.week}`;
});
const opponentStrength = computed(() => opponent.value ? `${Math.round(opponent.value.reputation)} OVR` : "N/A");
const tacticalFocus = computed(() => {
  if (!opponent.value) return "Stabilize lane control and objective timing";
  return opponent.value.reputation >= (userTeam.value?.reputation ?? 0)
    ? "Play safe early and scale to team fights"
    : "Pressure side lanes and contest first objectives";
});

function getTeamName(teamId: number) {
  return teams.value.find((team) => team.id === teamId)?.name ?? `Team ${teamId}`;
}

async function advanceWeek() {
  await gameStore.advanceWeek();
}
</script>
