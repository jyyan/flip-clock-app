<script setup lang="ts">
import type { Alarm } from "../types";

defineProps<{
  alarm: Alarm;
}>();

const emit = defineEmits<{
  toggle: [id: string];
  remove: [id: string];
}>();

const pad = (n: number) => n.toString().padStart(2, "0");

const repeatLabel: Record<string, string> = {
  once: "Once",
  daily: "Every day",
  weekdays: "Weekdays",
  custom: "Custom",
};

const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function getRepeatText(alarm: Alarm): string {
  if (alarm.repeat === "custom" && alarm.days.length > 0) {
    return alarm.days.map((d) => dayLabels[d]).join(", ");
  }
  return repeatLabel[alarm.repeat] || "";
}
</script>

<template>
  <div class="alarm-item" :class="{ 'alarm-item--disabled': !alarm.enabled }">
    <div class="alarm-item__left">
      <div class="alarm-item__time">
        {{ pad(alarm.time.hour) }}:{{ pad(alarm.time.minute) }}
      </div>
      <div class="alarm-item__meta">
        <span class="alarm-item__label">{{ alarm.label }}</span>
        <span class="alarm-item__repeat">{{ getRepeatText(alarm) }}</span>
      </div>
    </div>
    <div class="alarm-item__right">
      <button
        class="toggle-switch"
        :class="{ 'toggle-switch--on': alarm.enabled }"
        @click="emit('toggle', alarm.id)"
        :aria-label="alarm.enabled ? 'Disable alarm' : 'Enable alarm'"
      >
        <span class="toggle-switch__thumb"></span>
      </button>
      <button class="alarm-item__remove" @click="emit('remove', alarm.id)">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M4 4L12 12M12 4L4 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
.alarm-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  border-radius: 12px;
  background: var(--surface-elevated);
  transition: opacity 0.3s, transform 0.3s;
}

.alarm-item--disabled {
  opacity: 0.45;
}

.alarm-item__left {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
}

.alarm-item__time {
  font-family: "JetBrains Mono", monospace;
  font-size: 2rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--text-digit);
  min-width: 110px;
}

.alarm-item__meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.alarm-item__label {
  font-size: 0.9rem;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.alarm-item__repeat {
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.alarm-item__right {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

/* Toggle switch */
.toggle-switch {
  position: relative;
  width: 44px;
  height: 24px;
  border-radius: 12px;
  background: var(--accent-color);
  padding: 2px;
  transition: background 0.25s;
  cursor: pointer;
}

.toggle-switch--on {
  background: var(--accent-highlight);
}

.toggle-switch__thumb {
  display: block;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #fff;
  transition: transform 0.25s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
}

.toggle-switch--on .toggle-switch__thumb {
  transform: translateX(20px);
}

.alarm-item__remove {
  padding: 6px;
  color: var(--text-secondary);
  border-radius: 6px;
  transition: color 0.2s, background 0.2s;
  display: flex;
  align-items: center;
}

.alarm-item__remove:hover {
  color: var(--accent-highlight);
  background: rgba(233, 69, 96, 0.1);
}
</style>
