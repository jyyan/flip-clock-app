<script setup lang="ts">
import { ref, onMounted } from "vue";
import TopBar from "./components/TopBar.vue";
import FlipClock from "./components/FlipClock.vue";
import CountdownTimer from "./components/CountdownTimer.vue";
import AlarmManager from "./components/AlarmManager.vue";
import { initSettings } from "./stores/settings";
import type { AppMode } from "./types";

const mode = ref<AppMode>("clock");

onMounted(() => {
  initSettings();
});
</script>

<template>
  <TopBar :mode="mode" @update:mode="mode = $event" />
  <main class="main-content">
    <FlipClock v-if="mode === 'clock'" />
    <CountdownTimer v-else-if="mode === 'countdown'" />
    <AlarmManager v-else-if="mode === 'alarm'" />
  </main>
</template>

<style scoped>
.main-content {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--content-padding);
}
</style>
