import { getAppSettings, updateAppSettings } from "../database/db";

export function loadSettings() {
  return getAppSettings();
}

export function saveSettings(input: {
  compactMode?: boolean;
  autoSave?: boolean;
  managerName?: string;
}) {
  updateAppSettings(input);
  return getAppSettings();
}
