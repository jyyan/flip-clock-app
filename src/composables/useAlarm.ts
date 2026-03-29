import { ref, readonly } from "vue";
import type { Alarm, RepeatType } from "../types";

const alarms = ref<Alarm[]>([]);
const triggeredAlarm = ref<Alarm | null>(null);

let storeInstance: any = null;
let checkInterval: ReturnType<typeof setInterval> | null = null;
let lastCheckedMinute = -1;
let snoozeMap = new Map<string, number>(); // alarmId -> snooze until (timestamp)

async function loadStore() {
  try {
    const { load } = await import("@tauri-apps/plugin-store");
    storeInstance = await load("alarms.json");
    const saved = await storeInstance.get("alarms") as Alarm[] | null;
    if (saved && Array.isArray(saved)) {
      alarms.value = saved;
    }
  } catch {
    // Browser or plugin unavailable
  }
}

async function persist() {
  if (storeInstance) {
    await storeInstance.set("alarms", alarms.value);
    await storeInstance.save();
  }
}

function addAlarm(
  hour: number,
  minute: number,
  label: string,
  repeat: RepeatType,
  days: number[]
): Alarm {
  const alarm: Alarm = {
    id: crypto.randomUUID(),
    time: { hour, minute },
    label: label || "Alarm",
    enabled: true,
    repeat,
    days: repeat === "weekdays" ? [1, 2, 3, 4, 5] : days,
  };
  alarms.value.push(alarm);
  persist();
  return alarm;
}

function removeAlarm(id: string) {
  alarms.value = alarms.value.filter((a) => a.id !== id);
  persist();
}

function toggleAlarm(id: string) {
  const alarm = alarms.value.find((a) => a.id === id);
  if (alarm) {
    alarm.enabled = !alarm.enabled;
    persist();
  }
}

function shouldFireToday(alarm: Alarm, dayOfWeek: number): boolean {
  switch (alarm.repeat) {
    case "once":
    case "daily":
      return true;
    case "weekdays":
      return dayOfWeek >= 1 && dayOfWeek <= 5;
    case "custom":
      return alarm.days.includes(dayOfWeek);
  }
}

function checkAlarms() {
  const now = new Date();
  const currentMinute = now.getHours() * 60 + now.getMinutes();

  // Only check once per minute
  if (currentMinute === lastCheckedMinute) return;
  lastCheckedMinute = currentMinute;

  const dayOfWeek = now.getDay();
  const nowTs = now.getTime();

  for (const alarm of alarms.value) {
    if (!alarm.enabled) continue;

    const alarmMinute = alarm.time.hour * 60 + alarm.time.minute;
    if (alarmMinute !== currentMinute) continue;
    if (!shouldFireToday(alarm, dayOfWeek)) continue;

    // Check snooze
    const snoozeUntil = snoozeMap.get(alarm.id);
    if (snoozeUntil && nowTs < snoozeUntil) continue;
    snoozeMap.delete(alarm.id);

    triggerAlarm(alarm);
    break; // Only trigger one alarm at a time
  }
}

async function triggerAlarm(alarm: Alarm) {
  triggeredAlarm.value = alarm;

  // System notification
  try {
    const { sendNotification, isPermissionGranted, requestPermission } =
      await import("@tauri-apps/plugin-notification");
    let permitted = await isPermissionGranted();
    if (!permitted) {
      const result = await requestPermission();
      permitted = result === "granted";
    }
    if (permitted) {
      sendNotification({
        title: "FlipClock Alarm",
        body: `${pad(alarm.time.hour)}:${pad(alarm.time.minute)} — ${alarm.label}`,
      });
    }
  } catch {
    // Browser or not available
  }

  // Auto-disable one-time alarms
  if (alarm.repeat === "once") {
    alarm.enabled = false;
    persist();
  }
}

function dismissAlarm() {
  triggeredAlarm.value = null;
}

function snoozeAlarm(minutes = 5) {
  if (triggeredAlarm.value) {
    snoozeMap.set(triggeredAlarm.value.id, Date.now() + minutes * 60 * 1000);
    // Reset lastCheckedMinute so it can re-check
    lastCheckedMinute = -1;
    triggeredAlarm.value = null;
  }
}

function startChecking() {
  if (checkInterval) return;
  checkInterval = setInterval(checkAlarms, 1000);
}

function stopChecking() {
  if (checkInterval) {
    clearInterval(checkInterval);
    checkInterval = null;
  }
}

const pad = (n: number) => n.toString().padStart(2, "0");

export function useAlarm() {
  return {
    alarms: readonly(alarms),
    triggeredAlarm: readonly(triggeredAlarm),
    loadStore,
    addAlarm,
    removeAlarm,
    toggleAlarm,
    dismissAlarm,
    snoozeAlarm,
    startChecking,
    stopChecking,
  };
}
