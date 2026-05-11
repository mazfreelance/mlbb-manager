<template>
  <div class="flex h-full bg-transparent" :class="{ 'text-sm': settingsStore.data.compactMode }">
    <Sidebar />
    <div class="flex min-w-0 flex-1 flex-col">
      <Header />
      <main class="min-h-0 flex-1 overflow-y-auto p-6">
        <RouterView />
      </main>
    </div>
    <ToastStack />
  </div>
</template>

<script setup lang="ts">
import Header from "@/components/Header.vue";
import Sidebar from "@/components/Sidebar.vue";
import ToastStack from "@/components/ToastStack.vue";
import { useSettingsStore } from "@/stores/settingsStore";

const settingsStore = useSettingsStore();
</script>
