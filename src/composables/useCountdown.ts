import { ref, computed } from "vue";
import type { CountdownState } from "../types";

export function useCountdown() {
  const totalSeconds = ref(0);
  const remainingSeconds = ref(0);
  const isRunning = ref(false);
  let intervalId: ReturnType<typeof setInterval> | null = null;

  const hours = computed(() => Math.floor(remainingSeconds.value / 3600));
  const minutes = computed(() => Math.floor((remainingSeconds.value % 3600) / 60));
  const seconds = computed(() => remainingSeconds.value % 60);

  const state = computed<CountdownState>(() => ({
    hours: hours.value,
    minutes: minutes.value,
    seconds: seconds.value,
    isRunning: isRunning.value,
    totalSeconds: totalSeconds.value,
    remainingSeconds: remainingSeconds.value,
  }));

  function set(h: number, m: number, s: number) {
    const total = h * 3600 + m * 60 + s;
    totalSeconds.value = total;
    remainingSeconds.value = total;
  }

  function start() {
    if (remainingSeconds.value <= 0) return;
    isRunning.value = true;
    intervalId = setInterval(() => {
      if (remainingSeconds.value <= 0) {
        stop();
        return;
      }
      remainingSeconds.value--;
    }, 1000);
  }

  function pause() {
    isRunning.value = false;
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  function stop() {
    pause();
    remainingSeconds.value = 0;
  }

  function reset() {
    pause();
    remainingSeconds.value = totalSeconds.value;
  }

  return { state, hours, minutes, seconds, isRunning, set, start, pause, stop, reset };
}
