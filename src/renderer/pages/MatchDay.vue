<template>
  <section class="space-y-4">
    <PageTitle title="Match Day" eyebrow="Broadcast Center" />
    <div class="grid gap-4 md:grid-cols-[1fr_auto_1fr]">
      <SectionPanel title="Home Team">
        <select v-model.number="homeTeamId" class="w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white"><option :value="0">Select team</option><option v-for="team in teams" :key="team.id" :value="team.id">{{ team.name }}</option></select>
      </SectionPanel>
      <div class="grid place-items-center text-3xl font-black text-cyan-300">VS</div>
      <SectionPanel title="Away Team">
        <select v-model.number="awayTeamId" class="w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white"><option :value="0">Select team</option><option v-for="team in teams" :key="team.id" :value="team.id">{{ team.name }}</option></select>
      </SectionPanel>
    </div>
    <SectionPanel title="Draft Advantage">
      <p class="text-sm text-slate-200">Projected Draft Edge: {{ draftEdge }}</p>
      <PrimaryButton class="mt-3" :disabled="loading.simulatingMatch || !canSimulate" @click="simulate">{{ loading.simulatingMatch ? 'Simulating...' : 'Simulate Match' }}</PrimaryButton>
    </SectionPanel>
    <SectionPanel title="Match Timeline" v-if="selectedMatchEvents.length">
      <ul class="space-y-2">
        <li v-for="event in selectedMatchEvents" :key="event.id" class="animate-pulse rounded-xl border border-white/10 bg-slate-800/70 p-2 text-xs text-slate-200">
          <span class="mr-2 rounded-full bg-slate-700 px-2 py-0.5 text-[10px]">{{ event.minute.toFixed(2) }}m</span>
          {{ event.description }}
        </li>
      </ul>
    </SectionPanel>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { storeToRefs } from "pinia";
import { useGameStore } from "@/stores/gameStore";
import PageTitle from "@/components/ui/PageTitle.vue";
import SectionPanel from "@/components/ui/SectionPanel.vue";
import PrimaryButton from "@/components/ui/PrimaryButton.vue";

const gameStore = useGameStore();
const { teams, selectedMatchEvents, loading } = storeToRefs(gameStore);
const homeTeamId = ref(0);
const awayTeamId = ref(0);
const canSimulate = computed(() => homeTeamId.value > 0 && awayTeamId.value > 0 && homeTeamId.value !== awayTeamId.value);
const draftEdge = computed(() => canSimulate.value ? "Balanced with slight blue-side advantage" : "Select both teams");

async function simulate() { await gameStore.simulateMatch(homeTeamId.value, awayTeamId.value); }
onMounted(async () => { if (!teams.value.length) await gameStore.fetchTeams(); await gameStore.loadMatches(); });
</script>
