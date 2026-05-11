<template>
  <article class="rounded-2xl border border-white/10 bg-slate-900/80 p-4 shadow-xl backdrop-blur">
    <p class="text-[10px] uppercase tracking-[0.2em] text-slate-400">{{ title }}</p>
    <div class="mt-3">
      <slot />
    </div>
  </article>
</template>

<script setup lang="ts">
defineProps<{ title: string }>();
</script>
