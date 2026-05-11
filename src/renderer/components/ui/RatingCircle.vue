<template>
  <div class="relative h-16 w-16">
    <svg class="h-16 w-16 -rotate-90" viewBox="0 0 80 80">
      <circle cx="40" cy="40" r="30" class="fill-none stroke-slate-700" stroke-width="8" />
      <circle
        cx="40"
        cy="40"
        r="30"
        class="fill-none stroke-cyan-400"
        stroke-width="8"
        stroke-linecap="round"
        :stroke-dasharray="circumference"
        :stroke-dashoffset="dashOffset"
      />
    </svg>
    <div class="absolute inset-0 grid place-items-center text-sm font-bold text-white">{{ value }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = defineProps<{ value: number }>();
const normalized = computed(() => Math.max(0, Math.min(100, props.value)));
const circumference = 2 * Math.PI * 30;
const dashOffset = computed(() => circumference * (1 - normalized.value / 100));
</script>
