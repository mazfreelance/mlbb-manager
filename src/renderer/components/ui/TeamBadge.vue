<template>
  <div class="inline-flex items-center gap-2 rounded-full border border-white/10 bg-slate-800/80 px-3 py-1.5">
    <div class="grid h-6 w-6 place-items-center rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 text-[10px] font-bold text-white">
      {{ initials }}
    </div>
    <span class="text-xs font-semibold text-slate-100">{{ name }}</span>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
const props = defineProps<{ name: string }>();
const initials = computed(() => props.name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase());
</script>
