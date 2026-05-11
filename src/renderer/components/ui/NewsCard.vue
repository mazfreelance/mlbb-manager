<template>
  <article class="rounded-2xl border p-3 transition hover:-translate-y-0.5" :class="item.isRead ? 'border-white/10 bg-slate-900/70' : 'border-cyan-400/40 bg-cyan-500/10'">
    <div class="flex items-center justify-between gap-3">
      <span class="rounded-full px-2 py-1 text-[10px] font-semibold uppercase tracking-wide" :class="typeClass">{{ item.type }}</span>
      <span class="text-[11px] text-slate-400">Day {{ item.createdDay }}</span>
    </div>
    <p class="mt-2 text-sm font-semibold text-white">{{ item.title }}</p>
    <p class="mt-1 text-xs text-slate-300">{{ item.message }}</p>
  </article>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { InboxMessage } from "@shared/api";

const props = defineProps<{ item: InboxMessage }>();
const typeClass = computed(() => {
  const map: Record<string, string> = {
    MATCH: "bg-blue-500/20 text-blue-200",
    TRANSFER: "bg-amber-500/20 text-amber-200",
    PLAYER: "bg-emerald-500/20 text-emerald-200",
    FINANCE: "bg-violet-500/20 text-violet-200",
    SYSTEM: "bg-slate-500/20 text-slate-200"
  };
  return map[props.item.type] ?? map.SYSTEM;
});
</script>
