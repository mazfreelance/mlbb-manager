<template>
  <section class="space-y-4">
    <PageTitle title="League Command" eyebrow="Standings & Fixtures" />
    <div class="grid gap-4 xl:grid-cols-3">
      <SectionPanel title="League Table" class="xl:col-span-2">
        <DataTable>
          <thead class="bg-slate-800/80 text-[11px] uppercase tracking-wide text-slate-300"><tr><th class="px-2 py-2 text-left">Position</th><th class="px-2 py-2 text-left">Team</th><th class="px-2 py-2">Played</th><th class="px-2 py-2">Wins</th><th class="px-2 py-2">Losses</th><th class="px-2 py-2">Points</th><th class="px-2 py-2">Form</th></tr></thead>
          <tbody class="divide-y divide-white/10 text-slate-200"><tr v-for="(row, index) in standings" :key="row.id"><td class="px-2 py-2">{{ index + 1 }}</td><td class="px-2 py-2">{{ getTeamName(row.teamId) }}</td><td class="px-2 py-2 text-center">{{ row.played }}</td><td class="px-2 py-2 text-center">{{ row.wins }}</td><td class="px-2 py-2 text-center">{{ row.losses }}</td><td class="px-2 py-2 text-center font-bold text-cyan-300">{{ row.points }}</td><td class="px-2 py-2 text-center">{{ row.form.join(' ') || '-' }}</td></tr></tbody>
        </DataTable>
      </SectionPanel>
      <SectionPanel title="Current Week">
        <p class="text-sm text-slate-200">Week {{ leagueSeason?.currentWeek ?? '-' }}</p>
        <p class="text-xs text-slate-400">Status: {{ leagueSeason?.status ?? 'N/A' }}</p>
        <PrimaryButton v-if="!leagueSeason" class="mt-3" :disabled="loading.season" @click="createSeason">{{ loading.season ? 'Creating...' : 'Create Season' }}</PrimaryButton>
        <PrimaryButton v-else class="mt-3" :disabled="loading.advancingWeek || leagueSeason.status === 'COMPLETED'" @click="advanceWeek">{{ loading.advancingWeek ? 'Advancing...' : 'Advance Week' }}</PrimaryButton>
      </SectionPanel>
    </div>
    <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
      <FixtureCard v-for="fixture in weeklyFixtures.slice(0, 4)" :key="fixture.id" :home="getTeamName(fixture.homeTeamId)" :away="getTeamName(fixture.awayTeamId)" :week="fixture.week" :status="fixture.status" />
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import { storeToRefs } from "pinia";
import { useGameStore } from "@/stores/gameStore";
import PageTitle from "@/components/ui/PageTitle.vue";
import SectionPanel from "@/components/ui/SectionPanel.vue";
import DataTable from "@/components/ui/DataTable.vue";
import FixtureCard from "@/components/ui/FixtureCard.vue";
import PrimaryButton from "@/components/ui/PrimaryButton.vue";

const gameStore = useGameStore();
const { leagueSeason, standings, teams, weeklyFixtures, loading } = storeToRefs(gameStore);
function getTeamName(teamId: number) { return teams.value.find((team) => team.id === teamId)?.name ?? `Team ${teamId}`; }
async function createSeason() { await gameStore.createSeason(); }
async function advanceWeek() { await gameStore.advanceWeek(); }
onMounted(async () => { if (!teams.value.length) await gameStore.fetchTeams(); await Promise.all([gameStore.loadLeagueSeason(), gameStore.loadFixtures(), gameStore.loadStandings()]); });
</script>
