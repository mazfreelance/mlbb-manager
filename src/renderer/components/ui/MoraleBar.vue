<template>
  <div class="h-2 w-full overflow-hidden rounded-full bg-slate-800">
    <div
      class="h-full rounded-full transition-all duration-300"
      :class="toneClass"
      :style="{ width: `${clamped}%` }"
    />
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{ value: number }>();
const clamped = computed(() => Math.max(0, Math.min(100, props.value)));
const toneClass = computed(() => {
  if (clamped.value >= 75) return "bg-emerald-400";
  if (clamped.value >= 50) return "bg-blue-400";
  if (clamped.value >= 30) return "bg-amber-400";
  return "bg-rose-400";
});
</script>
