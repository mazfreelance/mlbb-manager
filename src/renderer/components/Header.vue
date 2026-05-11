<template>
  <header class="border-b border-white/10 bg-slate-900/70 px-6 py-4 backdrop-blur">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-xl font-bold tracking-wide text-white">{{ currentPageTitle }}</h1>
        <p class="text-[11px] uppercase tracking-[0.18em] text-slate-400">
          Manager {{ settingsStore.data.managerName }} · {{ gameStore.currentSeason }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2 text-xs">
        <span class="rounded-xl border border-white/10 bg-slate-800 px-3 py-1 text-slate-200">Week {{ gameStore.currentWeek }}</span>
        <span class="rounded-xl border border-white/10 bg-slate-800 px-3 py-1 text-slate-200">Day {{ gameStore.currentDay }}</span>
        <span class="rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-1 text-emerald-200">Budget: ${{ teamBudget.toLocaleString() }}</span>
        <span class="rounded-xl border border-blue-400/30 bg-blue-500/10 px-3 py-1 text-blue-200">Morale {{ Math.round(gameStore.dashboard.teamMorale) }}%</span>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRoute } from "vue-router";
import { useGameStore } from "@/stores/gameStore";
import { useSettingsStore } from "@/stores/settingsStore";

const route = useRoute();
const gameStore = useGameStore();
const settingsStore = useSettingsStore();

const currentPageTitle = computed(() => {
  const title = route.meta.title;
  return typeof title === "string" ? title : "Dashboard";
});

const teamBudget = computed(() => Math.round(gameStore.userTeam?.budget ?? 0));
</script>
