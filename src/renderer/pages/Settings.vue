<template>
  <section class="space-y-4 rounded-xl border border-slate-800 bg-slate-900/50 p-6">
    <h2 class="text-xl font-semibold text-white">Settings</h2>

    <div class="grid gap-3 md:max-w-xl">
      <label class="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/40 p-3">
        <span class="text-sm text-slate-200">Compact Mode</span>
        <input
          v-model="form.compactMode"
          type="checkbox"
          class="h-4 w-4 accent-brand-500"
        />
      </label>

      <label class="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-900/40 p-3">
        <span class="text-sm text-slate-200">Auto Save</span>
        <input
          v-model="form.autoSave"
          type="checkbox"
          class="h-4 w-4 accent-brand-500"
        />
      </label>

      <label class="space-y-1 rounded-lg border border-slate-800 bg-slate-900/40 p-3 text-xs text-slate-300">
        Manager Name
        <input
          v-model="form.managerName"
          class="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white"
        />
      </label>
    </div>

    <div class="flex gap-2">
      <button
        class="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-500"
        :disabled="settingsStore.loading"
        @click="save"
      >
        {{ settingsStore.loading ? "Saving..." : "Save Settings" }}
      </button>
    </div>

    <p class="text-xs text-slate-500">Electron v{{ appVersion || "..." }}</p>
    <p v-if="message" class="text-xs text-brand-300">{{ message }}</p>
    <p v-if="errorMessage" class="text-xs text-rose-300">{{ errorMessage }}</p>
  </section>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { useSettingsStore } from "@/stores/settingsStore";

const settingsStore = useSettingsStore();
const appVersion = ref("");
const message = ref("");
const errorMessage = ref("");

const form = reactive({
  compactMode: false,
  autoSave: true,
  managerName: "Manager"
});

async function save() {
  message.value = "";
  errorMessage.value = "";
  try {
    await settingsStore.updateSettings({
      compactMode: form.compactMode,
      autoSave: form.autoSave,
      managerName: form.managerName
    });
    message.value = "Settings updated.";
  } catch (error) {
    errorMessage.value = (error as Error).message;
  }
}

onMounted(async () => {
  await settingsStore.loadSettings();
  form.compactMode = settingsStore.data.compactMode;
  form.autoSave = settingsStore.data.autoSave;
  form.managerName = settingsStore.data.managerName;
  if (window.electronAPI) {
    appVersion.value = await window.electronAPI.getAppVersion();
  }
});
</script>
