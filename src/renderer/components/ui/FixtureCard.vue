<template>
  <article class="rounded-2xl border border-white/10 bg-slate-900/80 p-3 shadow-xl backdrop-blur">
    <p class="text-xs font-semibold text-white">{{ home }} vs {{ away }}</p>
    <p class="mt-1 text-[11px] uppercase tracking-wide text-slate-400">Week {{ week }} · {{ status }}</p>
  </article>
</template>

<script setup lang="ts">
defineProps<{ home: string; away: string; week: number; status: string }>();
</script>
