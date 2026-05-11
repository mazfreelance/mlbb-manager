<template>
  <div class="rounded-lg border border-slate-800 bg-slate-900/40 p-4 text-sm text-slate-300">
    {{ label }}
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    label?: string;
  }>(),
  {
    label: "Loading..."
  }
);
</script>
