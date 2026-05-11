<template>
  <span class="rounded-full px-2 py-1 text-[10px] font-semibold uppercase tracking-wide" :class="badgeClass">
    {{ role }}
  </span>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{ role: string }>();
const badgeClass = computed(() => {
  const map: Record<string, string> = {
    EXP: "bg-orange-400/20 text-orange-200",
    Jungle: "bg-emerald-400/20 text-emerald-200",
    Mid: "bg-blue-400/20 text-blue-200",
    Gold: "bg-amber-400/20 text-amber-200",
    Roam: "bg-violet-400/20 text-violet-200"
  };
  return map[props.role] ?? "bg-slate-600/40 text-slate-100";
});
</script>
