<template>
  <div class="mb-4 flex items-end justify-between gap-3">
    <div>
      <p v-if="eyebrow" class="text-[10px] uppercase tracking-[0.24em] text-cyan-300">{{ eyebrow }}</p>
      <h2 class="text-2xl font-bold text-white">{{ title }}</h2>
    </div>
    <slot name="actions" />
  </div>
</template>

<script setup lang="ts">
defineProps<{ title: string; eyebrow?: string }>();
</script>
