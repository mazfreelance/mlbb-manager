<template>
  <article class="hud-panel rounded-xl p-4">
    <div class="flex items-center justify-between">
      <p class="text-[11px] uppercase tracking-[0.18em] text-slate-400">{{ label }}</p>
      <span class="h-2.5 w-2.5 rounded-full bg-brand-400 shadow-[0_0_12px_rgba(34,211,238,0.9)]" />
    </div>
    <p class="mt-3 text-3xl font-bold leading-none text-white">{{ value }}</p>
    <p v-if="hint" class="mt-2 text-xs font-semibold text-brand-300">{{ hint }}</p>
  </article>
</template>

<script setup lang="ts">
defineProps<{
  label: string;
  value: string | number;
  hint?: string;
}>();
</script>
