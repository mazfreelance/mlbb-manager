<template>
  <div class="rounded-lg border border-rose-800 bg-rose-950/30 p-4 text-sm text-rose-300">
    {{ message }}
  </div>
</template>

<script setup lang="ts">
defineProps<{
  message: string;
}>();
</script>
