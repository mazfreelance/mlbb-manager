<template>
  <section class="mx-auto w-full max-w-3xl rounded-2xl border border-slate-800 bg-slate-900/70 p-8">
    <h2 class="text-2xl font-semibold text-white">New Career</h2>
    <p class="mt-1 text-sm text-slate-400">
      Create a new save file and enter the world as a manager.
    </p>

    <form class="mt-6 grid gap-4" @submit.prevent="submit">
      <label class="space-y-1 text-xs text-slate-300">
        Save Name
        <input
          v-model="form.saveName"
          class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
          required
        />
      </label>

      <label class="space-y-1 text-xs text-slate-300">
        Manager Name
        <input
          v-model="form.managerName"
          class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
          required
        />
      </label>

      <label class="space-y-1 text-xs text-slate-300">
        Club Name
        <input
          v-model="form.clubName"
          class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
          required
        />
      </label>

      <label class="space-y-1 text-xs text-slate-300">
        Starting Team Profile
        <select
          v-model.number="form.startingTeamId"
          class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
        >
          <option v-for="team in startingTeams" :key="team.id" :value="team.id">{{ team.name }}</option>
        </select>
      </label>

      <div class="flex gap-2">
        <button
          class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
          :disabled="careerStore.loading"
          type="submit"
        >
          {{ careerStore.loading ? "Creating..." : "Create Career" }}
        </button>
        <RouterLink
          to="/main-menu"
          class="rounded-lg bg-slate-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-600"
        >
          Back
        </RouterLink>
      </div>
    </form>

    <p v-if="errorMessage" class="mt-3 text-xs text-rose-300">{{ errorMessage }}</p>
  </section>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { useCareerStore } from "@/stores/careerStore";
import { useGameStore } from "@/stores/gameStore";

const router = useRouter();
const careerStore = useCareerStore();
const gameStore = useGameStore();

const errorMessage = ref("");
const form = reactive({
  saveName: "Career 1",
  managerName: "Manager",
  clubName: "Mythical Phoenix",
  startingTeamId: 1
});

const defaultTeams = [
  { id: 1, name: "Mythical Phoenix" },
  { id: 2, name: "Aurora Titans" },
  { id: 3, name: "Lunar Strikers" },
  { id: 4, name: "Crimson Echo" },
  { id: 5, name: "Iron Comets" },
  { id: 6, name: "Nebula Wolves" },
  { id: 7, name: "Celestial Orbit" },
  { id: 8, name: "Obsidian Vanguards" }
];

const startingTeams = computed(() =>
  gameStore.teams.length > 0 ? gameStore.teams : defaultTeams
);

async function submit() {
  errorMessage.value = "";
  try {
    await careerStore.createCareer(form);
    await router.push("/");
  } catch (error) {
    errorMessage.value = (error as Error).message;
  }
}
</script>
