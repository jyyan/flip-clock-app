<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import TopBar from "./components/TopBar.vue";
import FlipClock from "./components/FlipClock.vue";
import CountdownTimer from "./components/CountdownTimer.vue";
import AlarmManager from "./components/AlarmManager.vue";
import AlarmOverlay from "./components/AlarmOverlay.vue";
import { initSettings } from "./stores/settings";
import { useAlarm } from "./composables/useAlarm";
import type { AppMode } from "./types";

const mode = ref<AppMode>("clock");

const { triggeredAlarm, loadStore, startChecking, stopChecking, dismissAlarm, snoozeAlarm } = useAlarm();

// Keyboard shortcuts
function onKeyDown(e: KeyboardEvent) {
  // Escape: dismiss alarm overlay
  if (e.key === "Escape" && triggeredAlarm.value) {
    dismissAlarm();
    return;
  }

  // Ctrl+T: toggle always on top (handled by TopBar, but also emit here)
  if (e.ctrlKey && e.key === "t") {
    e.preventDefault();
    const pinBtn = document.querySelector(".topbar__pin") as HTMLButtonElement | null;
    pinBtn?.click();
    return;
  }

  // 1/2/3: switch tabs
  if (!e.ctrlKey && !e.altKey && !e.metaKey) {
    const modes: AppMode[] = ["clock", "countdown", "alarm"];
    const idx = Number(e.key) - 1;
    if (idx >= 0 && idx < modes.length) {
      mode.value = modes[idx];
    }
  }
}

onMounted(async () => {
  await initSettings();
  await loadStore();
  startChecking();
  window.addEventListener("keydown", onKeyDown);
});

onUnmounted(() => {
  stopChecking();
  window.removeEventListener("keydown", onKeyDown);
});
</script>

<template>
  <TopBar :mode="mode" @update:mode="mode = $event" />
  <main class="main-content">
    <Transition name="fade-slide" mode="out-in">
      <FlipClock v-if="mode === 'clock'" key="clock" />
      <CountdownTimer v-else-if="mode === 'countdown'" key="countdown" />
      <AlarmManager v-else-if="mode === 'alarm'" key="alarm" />
    </Transition>
  </main>

  <!-- Alarm trigger overlay -->
  <Transition name="overlay-fade">
    <AlarmOverlay
      v-if="triggeredAlarm"
      :alarm="triggeredAlarm"
      @dismiss="dismissAlarm"
      @snooze="snoozeAlarm"
    />
  </Transition>
</template>

<style scoped>
.main-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--content-padding);
}

/* Mode switch transition */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(8px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* Alarm overlay transition */
.overlay-fade-enter-active,
.overlay-fade-leave-active {
  transition: opacity 0.35s ease;
}

.overlay-fade-enter-from,
.overlay-fade-leave-to {
  opacity: 0;
}
</style>
