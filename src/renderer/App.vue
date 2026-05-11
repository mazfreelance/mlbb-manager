<template>
  <RouterView v-if="isStandaloneRoute" />
  <Layout v-else />
</template>

<script setup lang="ts">
import { computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import { useRouter } from "vue-router";
import Layout from "@/components/Layout.vue";
import { useCareerStore } from "@/stores/careerStore";
import { useSettingsStore } from "@/stores/settingsStore";
import { useGameStore } from "@/stores/gameStore";

const route = useRoute();
const router = useRouter();
const isStandaloneRoute = computed(() => route.meta.shell === false);

const careerStore = useCareerStore();
const settingsStore = useSettingsStore();
const gameStore = useGameStore();

onMounted(async () => {
  await Promise.all([careerStore.loadCareers(), settingsStore.loadSettings()]);
  if (!careerStore.activeCareer && !isStandaloneRoute.value) {
    await router.push("/main-menu");
    return;
  }
  if (careerStore.activeCareer && gameStore.playerCount === 0) {
    await gameStore.initializeWorld().catch(() => undefined);
  }
});
</script>
