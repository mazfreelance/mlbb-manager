<template>
  <section class="rounded-2xl border border-white/10 bg-slate-900/80 p-4 shadow-xl backdrop-blur">
    <p class="text-[10px] uppercase tracking-[0.2em] text-slate-400">{{ label }}</p>
    <p class="mt-2 text-2xl font-bold text-white">{{ value }}</p>
    <p v-if="hint" class="mt-1 text-xs text-slate-300">{{ hint }}</p>
  </section>
</template>

<script setup lang="ts">
defineProps<{ label: string; value: string | number; hint?: string }>();
</script>
