<template>
  <section class="mx-auto flex h-full w-full max-w-3xl items-center justify-center px-6">
    <div class="w-full rounded-2xl border border-slate-800 bg-slate-900/70 p-8">
      <p class="text-xs uppercase tracking-wider text-brand-300">MYTHICAL MANAGER</p>
      <h1 class="mt-2 text-3xl font-bold text-white">Main Menu</h1>
      <p class="mt-2 text-sm text-slate-400">
        Start a new career or continue an existing save.
      </p>

      <div class="mt-6 grid gap-3">
        <RouterLink
          to="/new-career"
          class="rounded-lg bg-brand-600 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-brand-500"
        >
          New Career
        </RouterLink>
        <RouterLink
          to="/load-career"
          class="rounded-lg bg-slate-700 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-slate-600"
        >
          Load Career
        </RouterLink>
        <RouterLink
          to="/settings"
          class="rounded-lg bg-slate-700 px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-slate-600"
        >
          Settings
        </RouterLink>
        <button
          class="rounded-lg border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:bg-slate-800"
          @click="exitGame"
        >
          Exit Game
        </button>
      </div>

      <p v-if="activeCareer" class="mt-4 text-xs text-slate-400">
        Active save: {{ activeCareer.saveName }} ({{ activeCareer.clubName }})
      </p>
      <p v-if="errorMessage" class="mt-2 text-xs text-rose-300">{{ errorMessage }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useCareerStore } from "@/stores/careerStore";

const careerStore = useCareerStore();
const errorMessage = ref("");

const activeCareer = computed(() => careerStore.activeCareer);

function exitGame() {
  if (!window.electronAPI?.quitApp) {
    errorMessage.value = "Quit API unavailable.";
    return;
  }
  window.electronAPI.quitApp().catch((error) => {
    errorMessage.value = (error as Error).message;
  });
}
</script>
