<template>
  <div class="rounded-lg border border-dashed border-slate-700 bg-slate-900/30 p-4 text-sm text-slate-400">
    {{ label }}
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    label?: string;
  }>(),
  {
    label: "No data available."
  }
);
</script>
