<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import type { AppMode } from "../types";

defineProps<{
  mode: AppMode;
}>();

const emit = defineEmits<{
  "update:mode": [mode: AppMode];
}>();

const pinned = ref(false);

async function togglePin() {
  pinned.value = !pinned.value;
  try {
    const { invoke } = await import("@tauri-apps/api/core");
    await invoke("set_always_on_top", { pinned: pinned.value });
  } catch {
    // Browser fallback
  }
}

// Listen for tray pin changes
onMounted(async () => {
  try {
    const { listen } = await import("@tauri-apps/api/event");
    const unlisten = await listen<boolean>("tray-pin-changed", (event) => {
      pinned.value = event.payload;
    });
    onUnmounted(() => unlisten());
  } catch {
    // Browser fallback
  }
});

const tabs: { id: AppMode; label: string; icon: string }[] = [
  { id: "clock", label: "Clock", icon: "🕐" },
  { id: "countdown", label: "Timer", icon: "⏱" },
  { id: "alarm", label: "Alarm", icon: "⏰" },
];
</script>

<template>
  <div class="topbar">
    <!-- Tabs (centered) -->
    <div class="topbar__tabs">
      <button
        v-for="tab in tabs"
        :key="tab.id"
        class="topbar__tab"
        :class="{ 'topbar__tab--active': mode === tab.id }"
        @click="emit('update:mode', tab.id)"
      >
        <span class="topbar__tab-icon">{{ tab.icon }}</span>
        <span class="topbar__tab-label">{{ tab.label }}</span>
      </button>
    </div>

    <!-- Pin button (right) -->
    <button
      class="topbar__pin"
      :class="{ 'topbar__pin--active': pinned }"
      @click="togglePin"
      title="Always on Top (Ctrl+T)"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path
          d="M10.5 1.5L14.5 5.5L10 10L11 14L7 10L2 15L6 10L2 6L6 5Z"
          :fill="pinned ? 'currentColor' : 'none'"
          stroke="currentColor"
          stroke-width="1.2"
          stroke-linejoin="round"
        />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.topbar {
  height: var(--topbar-height);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 12px;
  border-bottom: 1px solid var(--border-color);
  background: var(--surface-color);
  position: relative;
  -webkit-app-region: drag;
}

.topbar__tabs {
  display: flex;
  gap: 2px;
  -webkit-app-region: no-drag;
}

.topbar__tab {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 16px;
  border-radius: 6px;
  font-size: 0.82rem;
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

.topbar__tab-icon {
  font-size: 0.85rem;
  line-height: 1;
}

.topbar__tab-label {
  line-height: 1;
}

/* Pin button */
.topbar__pin {
  position: absolute;
  right: 12px;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-secondary);
  transition: all 0.2s;
  -webkit-app-region: no-drag;
}

.topbar__pin:hover {
  color: var(--text-primary);
  background: var(--surface-elevated);
}

.topbar__pin--active {
  color: var(--accent-highlight);
}

.topbar__pin--active:hover {
  color: var(--accent-highlight);
}
</style>
