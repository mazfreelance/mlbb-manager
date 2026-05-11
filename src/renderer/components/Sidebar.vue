<template>
  <aside class="flex w-72 shrink-0 flex-col border-r border-white/10 bg-slate-900/75 p-4 backdrop-blur">
    <div class="mb-5 rounded-2xl border border-white/10 bg-slate-800/70 p-4 shadow-xl">
      <div class="flex items-center gap-3">
        <div class="grid h-12 w-12 place-items-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-700 text-lg font-black text-white">MM</div>
        <div>
          <p class="text-[10px] uppercase tracking-[0.2em] text-slate-400">Club Identity</p>
          <p class="text-sm font-bold text-white">Mythical Manager</p>
        </div>
      </div>
    </div>

    <nav class="flex-1 space-y-1">
      <RouterLink
        v-for="item in navItems"
        :key="item.path + item.label"
        :to="item.path"
        class="flex items-center justify-between rounded-xl px-3 py-2 text-sm font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
        active-class="bg-gradient-to-r from-cyan-500/25 to-blue-600/10 text-white shadow-[0_0_20px_rgba(56,189,248,0.2)]"
      >
        <span class="flex items-center gap-2">
          <span class="grid h-6 w-6 place-items-center rounded-lg bg-slate-700/80 text-[10px]">{{ item.icon }}</span>
          {{ item.label }}
        </span>
        <span v-if="item.path === '/inbox' && unreadInboxCount > 0" class="rounded-full bg-cyan-500/25 px-2 py-0.5 text-[10px] text-cyan-100">{{ unreadInboxCount }}</span>
      </RouterLink>
    </nav>

    <div class="mt-4 rounded-2xl border border-white/10 bg-slate-800/50 p-3">
      <p class="text-xs font-semibold text-white">Manager Desk</p>
      <p class="text-[11px] text-slate-400">Profile and settings</p>
      <RouterLink to="/settings" class="mt-2 inline-block text-xs font-semibold text-cyan-300 hover:text-cyan-200">Open Settings</RouterLink>
    </div>
  </aside>
</template>

<script setup lang="ts">
import { storeToRefs } from "pinia";
import { useGameStore } from "@/stores/gameStore";

const gameStore = useGameStore();
const { unreadInboxCount } = storeToRefs(gameStore);

const navItems = [
  { label: "Dashboard", path: "/", icon: "DB" },
  { label: "Squad", path: "/squad", icon: "SQ" },
  { label: "Training", path: "/squad", icon: "TR" },
  { label: "Draft Room", path: "/draft-room", icon: "DR" },
  { label: "Match Day", path: "/match-day", icon: "MD" },
  { label: "League", path: "/league", icon: "LG" },
  { label: "Transfers", path: "/transfer-market", icon: "TF" },
  { label: "Inbox", path: "/inbox", icon: "IN" },
  { label: "Analytics", path: "/league", icon: "AN" },
  { label: "Settings", path: "/settings", icon: "ST" }
];
</script>
