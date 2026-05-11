<template>
  <section class="space-y-4">
    <PageTitle title="Squad Management" eyebrow="Team Operations" />
    <div class="flex flex-wrap items-center gap-2">
      <input v-model="search" placeholder="Search player" class="rounded-xl border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white" />
      <select v-model="roleFilter" class="rounded-xl border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white">
        <option value="ALL">All Roles</option><option v-for="role in roles" :key="role" :value="role">{{ role }}</option>
      </select>
      <PrimaryButton :disabled="loading.players" @click="reloadPlayers">{{ loading.players ? 'Loading...' : 'Refresh Players' }}</PrimaryButton>
    </div>

    <DataTable>
      <thead class="bg-slate-800/80 text-[11px] uppercase tracking-wide text-slate-300"><tr><th class="px-3 py-2 text-left">Player</th><th class="px-3 py-2 text-left">Role</th><th class="px-3 py-2">Mechanics</th><th class="px-3 py-2">Macro</th><th class="px-3 py-2 text-left">Morale</th><th class="px-3 py-2">Potential</th><th class="px-3 py-2">Salary</th><th class="px-3 py-2">Action</th></tr></thead>
      <tbody class="divide-y divide-white/10 text-slate-200">
        <tr v-for="player in pagedPlayers" :key="player.id" class="bg-slate-900/45">
          <td class="px-3 py-2"><div class="flex items-center gap-2"><div class="grid h-8 w-8 place-items-center rounded-full bg-slate-700 text-[10px]">{{ initials(player.name) }}</div>{{ player.name }}</div></td>
          <td class="px-3 py-2"><FormBadge :role="player.role" /></td>
          <td class="px-3 py-2 text-center">{{ player.mechanics.toFixed(1) }}</td>
          <td class="px-3 py-2 text-center">{{ player.macro.toFixed(1) }}</td>
          <td class="px-3 py-2"><MoraleBar :value="player.morale" /></td>
          <td class="px-3 py-2 text-center text-amber-300">{{ stars(player.potential) }}</td>
          <td class="px-3 py-2 text-center">${{ player.salary.toLocaleString() }}</td>
          <td class="px-3 py-2 text-center"><button class="rounded-lg border border-cyan-400/40 px-2 py-1 text-xs text-cyan-200" @click="openProfile(player.id)">View Profile</button></td>
        </tr>
      </tbody>
    </DataTable>

    <SectionPanel v-if="selectedPlayerProfile" title="Player Profile">
      <div class="grid gap-3 md:grid-cols-2 text-sm text-slate-200">
        <p><span class="text-slate-400">Name:</span> {{ selectedPlayerProfile.player.name }}</p>
        <p><span class="text-slate-400">Role:</span> {{ selectedPlayerProfile.player.role }}</p>
        <p><span class="text-slate-400">Overall:</span> {{ selectedPlayerProfile.overall }}</p>
        <p><span class="text-slate-400">Salary:</span> ${{ selectedPlayerProfile.player.salary.toLocaleString() }}</p>
        <p><span class="text-slate-400">Morale:</span> {{ selectedPlayerProfile.player.morale.toFixed(1) }}</p>
        <p><span class="text-slate-400">Recent Form:</span> {{ formatRecentForm(selectedPlayerProfile.recentForm) }}</p>
      </div>
      <PrimaryButton class="mt-3" @click="gameStore.closePlayerProfile">Close</PrimaryButton>
    </SectionPanel>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { storeToRefs } from "pinia";
import { useGameStore } from "@/stores/gameStore";
import PageTitle from "@/components/ui/PageTitle.vue";
import PrimaryButton from "@/components/ui/PrimaryButton.vue";
import DataTable from "@/components/ui/DataTable.vue";
import FormBadge from "@/components/ui/FormBadge.vue";
import MoraleBar from "@/components/ui/MoraleBar.vue";
import SectionPanel from "@/components/ui/SectionPanel.vue";

const gameStore = useGameStore();
const { userTeamPlayers, loading, selectedPlayerProfile } = storeToRefs(gameStore);
const search = ref("");
const roleFilter = ref("ALL");
const roles = ["EXP", "Jungle", "Mid", "Gold", "Roam"];
const pageSize = 20;

const filteredPlayers = computed(() => userTeamPlayers.value.filter((player) => (roleFilter.value === "ALL" || player.role === roleFilter.value) && player.name.toLowerCase().includes(search.value.toLowerCase())));
const pagedPlayers = computed(() => filteredPlayers.value.slice(0, pageSize));

function initials(name: string) { return name.split(" ").map((x) => x[0]).join("").slice(0, 2).toUpperCase(); }
function stars(value: number) { return "?".repeat(Math.max(1, Math.min(5, Math.round(value / 20)))); }
function formatRecentForm(values: number[]) { return values.length ? values.map((v) => v.toFixed(1)).join(" · ") : "No ratings yet"; }
async function openProfile(playerId: number) { await gameStore.openPlayerProfile(playerId); }
async function reloadPlayers() { await Promise.all([gameStore.fetchPlayers(), gameStore.fetchTeams(), gameStore.loadTransferMarket()]); }
onMounted(async () => { await reloadPlayers(); });
</script>
