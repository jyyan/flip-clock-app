<script setup lang="ts">
import type { AppMode } from "../types";

defineProps<{
  mode: AppMode;
}>();

const emit = defineEmits<{
  "update:mode": [mode: AppMode];
}>();

const tabs: { id: AppMode; label: string }[] = [
  { id: "clock", label: "Clock" },
  { id: "countdown", label: "Timer" },
  { id: "alarm", label: "Alarm" },
];
</script>

<template>
  <div class="topbar">
    <div class="topbar__tabs">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        class="topbar__tab"
        :class="{ 'topbar__tab--active': mode === tab.id }"
        @click="emit('update:mode', tab.id)"
      >
        {{ tab.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.topbar {
  height: var(--topbar-height);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 16px;
  border-bottom: 1px solid var(--border-color);
  background: var(--surface-color);
  -webkit-app-region: drag;
}

.topbar__tabs {
  display: flex;
  gap: 4px;
  -webkit-app-region: no-drag;
}

.topbar__tab {
  padding: 6px 20px;
  border-radius: 6px;
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--text-secondary);
  transition: all 0.2s;
}

.topbar__tab:hover {
  color: var(--text-primary);
  background: var(--surface-elevated);
}

.topbar__tab--active {
  color: #fff;
  background: var(--accent-highlight);
}

.topbar__tab--active:hover {
  background: var(--accent-highlight);
  opacity: 0.9;
}
</style>
