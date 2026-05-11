<template>
  <section class="space-y-4">
    <PageTitle title="Draft Room" eyebrow="Tactical Console" />

    <SectionPanel title="Start Draft" v-if="!draftSession || draftSession.status !== 'ACTIVE'">
      <div class="grid gap-3 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <label class="text-xs text-slate-300">
          Home Team
          <select v-model.number="homeTeamId" class="mt-1 w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white">
            <option :value="0">Select team</option>
            <option v-for="team in teams" :key="team.id" :value="team.id">{{ team.name }}</option>
          </select>
        </label>
        <label class="text-xs text-slate-300">
          Away Team
          <select v-model.number="awayTeamId" class="mt-1 w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white">
            <option :value="0">Select team</option>
            <option v-for="team in teams" :key="team.id" :value="team.id">{{ team.name }}</option>
          </select>
        </label>
        <PrimaryButton :disabled="!canStart || loading.draft" @click="start">{{ loading.draft ? "Starting..." : "Start Draft" }}</PrimaryButton>
      </div>
    </SectionPanel>

    <div class="grid gap-4 xl:grid-cols-3" v-else>
      <SectionPanel title="Current Turn">
        <p class="text-sm text-slate-200">Turn {{ draftSession.currentTurn }} / {{ draftSession.maxTurns }}</p>
        <p class="mt-1 text-xs text-slate-300">{{ currentTurnLabel }}</p>
        <PrimaryButton class="mt-3" :disabled="loading.draft" @click="finalize">Finalize Draft</PrimaryButton>
      </SectionPanel>
      <SectionPanel title="Home Draft Score">
        <p class="text-2xl font-bold text-cyan-300">{{ draftScores.home.total.toFixed(2) }}</p>
        <p class="text-xs text-slate-300">Role {{ draftScores.home.roleFit.toFixed(2) }} · Synergy {{ draftScores.home.synergy.toFixed(2) }}</p>
      </SectionPanel>
      <SectionPanel title="Away Draft Score">
        <p class="text-2xl font-bold text-amber-300">{{ draftScores.away.total.toFixed(2) }}</p>
        <p class="text-xs text-slate-300">Role {{ draftScores.away.roleFit.toFixed(2) }} · Synergy {{ draftScores.away.synergy.toFixed(2) }}</p>
      </SectionPanel>
    </div>

    <SectionPanel title="Hero Pool Grid" v-if="draftSession && draftSession.status === 'ACTIVE'">
      <div class="grid grid-cols-2 gap-2 md:grid-cols-4 xl:grid-cols-6">
        <button
          v-for="hero in draftAvailableHeroes"
          :key="hero.id"
          class="rounded-xl border border-white/10 bg-slate-800/70 p-2 text-left text-xs text-slate-200 transition hover:border-cyan-300/50"
          :disabled="loading.draft"
          @click="selectHero(hero.id)"
        >
          <div class="mb-2 flex items-center gap-2">
            <img
              v-if="hero.imageUrl"
              :src="hero.imageUrl"
              :alt="hero.name"
              class="h-8 w-8 rounded-md border border-white/10 object-cover"
            />
            <div v-else class="grid h-8 w-8 place-items-center rounded-md bg-slate-700 text-[10px] font-bold">
              {{ heroInitials(hero.name) }}
            </div>
            <p class="font-semibold">{{ hero.name }}</p>
          </div>
          <p class="text-[10px] text-slate-400">{{ hero.role }} · Meta {{ hero.metaScore.toFixed(1) }}</p>
        </button>
      </div>
    </SectionPanel>

    <SectionPanel title="Draft Timeline" v-if="draftActions.length">
      <ul class="space-y-2 text-xs text-slate-200">
        <li v-for="action in draftActions" :key="action.id" class="rounded-xl border border-white/10 bg-slate-800/70 p-2">
          T{{ action.turnNumber }} · {{ action.teamSide }} · {{ action.actionType }} · Hero #{{ action.heroId }}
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
const { teams, loading, draftSession, draftActions, draftAvailableHeroes, draftScores, currentDraftTurn } = storeToRefs(gameStore);
const homeTeamId = ref(0);
const awayTeamId = ref(0);

const canStart = computed(() => homeTeamId.value > 0 && awayTeamId.value > 0 && homeTeamId.value !== awayTeamId.value);
const currentTurnLabel = computed(() => {
  if (!currentDraftTurn.value) return "Draft completed";
  return `${currentDraftTurn.value.teamSide} must ${currentDraftTurn.value.actionType}`;
});

async function start() {
  await gameStore.startDraft(homeTeamId.value, awayTeamId.value);
}

async function selectHero(heroId: number) {
  if (!currentDraftTurn.value) return;
  if (currentDraftTurn.value.actionType === "BAN") {
    await gameStore.draftBan(heroId);
    return;
  }
  await gameStore.draftPick(heroId);
}

async function finalize() {
  await gameStore.finalizeDraft();
}

function heroInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0] ?? "")
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

onMounted(async () => {
  if (!teams.value.length) await gameStore.fetchTeams();
  await gameStore.loadDraftState();
});
</script>
