<template>
  <section class="mx-auto w-full max-w-4xl rounded-2xl border border-slate-800 bg-slate-900/70 p-8">
    <div class="flex items-center justify-between">
      <h2 class="text-2xl font-semibold text-white">Load Career</h2>
      <button
        class="rounded-lg bg-slate-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-600"
        :disabled="careerStore.loading"
        @click="reload"
      >
        {{ careerStore.loading ? "Loading..." : "Refresh" }}
      </button>
    </div>

    <LoadingState v-if="careerStore.loading" class="mt-4" label="Loading careers..." />
    <ul v-else class="mt-4 space-y-2">
      <li
        v-for="career in careerStore.careers"
        :key="career.id"
        class="rounded-lg border border-slate-800 bg-slate-900/40 p-3"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p class="text-sm font-semibold text-white">{{ career.saveName }}</p>
            <p class="text-xs text-slate-400">
              {{ career.clubName }} | {{ career.currentSeason }} | Week {{ career.currentWeek }}
            </p>
            <p class="text-[10px] text-slate-500">Updated: {{ formatTime(career.updatedAt) }}</p>
          </div>
          <div class="flex gap-2">
            <button
              class="rounded border border-slate-700 px-3 py-1 text-xs text-slate-200 hover:bg-slate-800"
              @click="load(career.id)"
            >
              Load
            </button>
            <button
              class="rounded border border-rose-700 px-3 py-1 text-xs text-rose-200 hover:bg-rose-900/30"
              @click="remove(career.id)"
            >
              Delete
            </button>
          </div>
        </div>
      </li>
      <li v-if="careerStore.careers.length === 0">
        <EmptyState label="No career saves found." />
      </li>
    </ul>

    <div class="mt-4 flex gap-2">
      <RouterLink
        to="/new-career"
        class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
      >
        Create New Career
      </RouterLink>
      <RouterLink
        to="/main-menu"
        class="rounded-lg bg-slate-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-600"
      >
        Back
      </RouterLink>
    </div>

    <ErrorState v-if="errorMessage" class="mt-3" :message="errorMessage" />
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import { useCareerStore } from "@/stores/careerStore";
import EmptyState from "@/components/EmptyState.vue";
import ErrorState from "@/components/ErrorState.vue";
import LoadingState from "@/components/LoadingState.vue";

const router = useRouter();
const careerStore = useCareerStore();
const errorMessage = ref("");

function formatTime(value: string) {
  return new Date(value).toLocaleString();
}

async function reload() {
  errorMessage.value = "";
  try {
    await careerStore.loadCareers();
  } catch (error) {
    errorMessage.value = (error as Error).message;
  }
}

async function load(saveId: number) {
  errorMessage.value = "";
  try {
    await careerStore.loadCareer(saveId);
    await router.push("/");
  } catch (error) {
    errorMessage.value = (error as Error).message;
  }
}

async function remove(saveId: number) {
  errorMessage.value = "";
  try {
    await careerStore.deleteCareer(saveId);
  } catch (error) {
    errorMessage.value = (error as Error).message;
  }
}

onMounted(async () => {
  await reload();
});
</script>
