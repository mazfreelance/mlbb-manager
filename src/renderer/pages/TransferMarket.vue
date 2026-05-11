<template>
  <section class="space-y-4 rounded-xl border border-slate-800 bg-slate-900/50 p-6">
    <div class="flex items-center justify-between">
      <div>
        <h2 class="text-xl font-semibold text-white">Transfer Market</h2>
        <p class="text-xs text-slate-400">
          Team Budget: {{ userTeam?.budget?.toLocaleString() || "0" }}
        </p>
      </div>
      <button
        class="rounded-lg bg-slate-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-slate-600"
        :disabled="loading.transferMarket"
        @click="reload"
      >
        {{ loading.transferMarket ? "Loading..." : "Refresh" }}
      </button>
    </div>

    <div class="overflow-x-auto rounded-lg border border-slate-800">
      <table class="min-w-full text-xs">
        <thead class="bg-slate-900/80 text-slate-400">
          <tr>
            <th class="px-2 py-2 text-left">Name</th>
            <th class="px-2 py-2 text-left">Role</th>
            <th class="px-2 py-2 text-left">Potential</th>
            <th class="px-2 py-2 text-left">Salary</th>
            <th class="px-2 py-2 text-left">Action</th>
          </tr>
        </thead>
        <tbody class="text-slate-200">
          <tr v-for="player in transferMarket" :key="player.id">
            <td class="px-2 py-2">{{ player.name }}</td>
            <td class="px-2 py-2">{{ player.role }}</td>
            <td class="px-2 py-2">{{ player.potential.toFixed(1) }}</td>
            <td class="px-2 py-2">{{ player.salary.toLocaleString() }}</td>
            <td class="px-2 py-2">
              <button
                class="rounded border border-slate-700 px-2 py-1 text-[10px] hover:bg-slate-800"
                :disabled="loading.signingPlayer"
                @click="sign(player.id)"
              >
                Sign
              </button>
            </td>
          </tr>
          <tr v-if="transferMarket.length === 0">
            <td class="px-2 py-4 text-center text-slate-400" colspan="5">
              No available players.
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <p v-if="errorMessage" class="text-xs text-rose-300">{{ errorMessage }}</p>
  </section>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import { storeToRefs } from "pinia";
import { useGameStore } from "@/stores/gameStore";

const gameStore = useGameStore();
const { transferMarket, userTeam, loading } = storeToRefs(gameStore);
const errorMessage = ref("");

async function reload() {
  errorMessage.value = "";
  try {
    await Promise.all([gameStore.loadTransferMarket(), gameStore.fetchTeams()]);
  } catch (error) {
    errorMessage.value = (error as Error).message;
  }
}

async function sign(playerId: number) {
  errorMessage.value = "";
  try {
    await gameStore.signPlayer(playerId);
  } catch (error) {
    errorMessage.value = (error as Error).message;
  }
}

onMounted(async () => {
  await reload();
});
</script>
