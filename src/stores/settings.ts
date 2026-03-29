import { ref } from "vue";
import type { AppSettings } from "../types";

const defaults: AppSettings = {
  use24Hour: true,
  showSeconds: true,
  alarms: [],
};

const settings = ref<AppSettings>({ ...defaults });
let storeInstance: any = null;

export async function initSettings() {
  try {
    const { load } = await import("@tauri-apps/plugin-store");
    storeInstance = await load("settings.json");

    const use24Hour = await storeInstance.get("use24Hour") as boolean | null;
    const showSeconds = await storeInstance.get("showSeconds") as boolean | null;

    if (use24Hour !== null && use24Hour !== undefined) settings.value.use24Hour = use24Hour;
    if (showSeconds !== null && showSeconds !== undefined) settings.value.showSeconds = showSeconds;
  } catch {
    // Running in browser or plugin not available — use defaults
  }
}

export async function saveSetting<K extends keyof AppSettings>(key: K, value: AppSettings[K]) {
  settings.value[key] = value;
  if (storeInstance) {
    await storeInstance.set(key, value);
    await storeInstance.save();
  }
}

export function useSettings() {
  return { settings, initSettings, saveSetting };
}
