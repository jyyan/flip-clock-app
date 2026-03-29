import { ref } from "vue";
import type { Alarm, WeekDay } from "../types";

const WEEKDAYS: WeekDay[] = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

export function useAlarm() {
  const alarms = ref<Alarm[]>([]);

  function addAlarm(hour: number, minute: number, label = "") {
    const alarm: Alarm = {
      id: crypto.randomUUID(),
      hour,
      minute,
      enabled: true,
      label,
      repeat: [],
    };
    alarms.value.push(alarm);
    return alarm;
  }

  function removeAlarm(id: string) {
    alarms.value = alarms.value.filter((a) => a.id !== id);
  }

  function toggleAlarm(id: string) {
    const alarm = alarms.value.find((a) => a.id === id);
    if (alarm) {
      alarm.enabled = !alarm.enabled;
    }
  }

  function checkAlarms(): Alarm[] {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentDay = WEEKDAYS[now.getDay()];

    return alarms.value.filter((alarm) => {
      if (!alarm.enabled) return false;
      if (alarm.hour !== currentHour || alarm.minute !== currentMinute) return false;
      if (alarm.repeat.length > 0 && !alarm.repeat.includes(currentDay)) return false;
      return true;
    });
  }

  return { alarms, addAlarm, removeAlarm, toggleAlarm, checkAlarms };
}
