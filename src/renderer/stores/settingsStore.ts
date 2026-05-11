import { defineStore } from "pinia";
import type { SettingsData } from "@shared/api";
import { getSettings, updateSettings } from "@/services/apiClient";

interface SettingsState {
  data: SettingsData;
  loading: boolean;
}

export const useSettingsStore = defineStore("settings", {
  state: (): SettingsState => ({
    data: {
      compactMode: false,
      autoSave: true,
      managerName: "Manager"
    },
    loading: false
  }),
  actions: {
    async loadSettings() {
      this.loading = true;
      try {
        const result = await getSettings();
        this.data = result.settings;
      } finally {
        this.loading = false;
      }
    },
    async updateSettings(input: Partial<SettingsData>) {
      this.loading = true;
      try {
        const result = await updateSettings(input);
        this.data = result.settings;
      } finally {
        this.loading = false;
      }
    }
  }
});
