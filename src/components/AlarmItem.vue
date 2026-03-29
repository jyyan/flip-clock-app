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
</script>

<template>
  <div class="alarm-item" :class="{ 'alarm-item--disabled': !alarm.enabled }">
    <div class="alarm-item__time">
      {{ pad(alarm.hour) }}:{{ pad(alarm.minute) }}
    </div>
    <div class="alarm-item__label">{{ alarm.label || "Alarm" }}</div>
    <div class="alarm-item__actions">
      <button
        class="alarm-item__toggle"
        :class="{ 'alarm-item__toggle--on': alarm.enabled }"
        @click="emit('toggle', alarm.id)"
      >
        {{ alarm.enabled ? "ON" : "OFF" }}
      </button>
      <button class="alarm-item__remove" @click="emit('remove', alarm.id)">✕</button>
    </div>
  </div>
</template>

<style scoped>
.alarm-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px 16px;
  border-radius: 10px;
  background: var(--surface-elevated);
  transition: opacity 0.2s;
}

.alarm-item--disabled {
  opacity: 0.5;
}

.alarm-item__time {
  font-size: 1.8rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  min-width: 100px;
}

.alarm-item__label {
  flex: 1;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.alarm-item__actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.alarm-item__toggle {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
  background: var(--accent-color);
  color: var(--text-secondary);
  transition: all 0.2s;
}

.alarm-item__toggle--on {
  background: var(--accent-highlight);
  color: #fff;
}

.alarm-item__remove {
  padding: 4px 8px;
  font-size: 0.9rem;
  color: var(--text-secondary);
  border-radius: 6px;
  transition: color 0.2s;
}

.alarm-item__remove:hover {
  color: var(--accent-highlight);
}
</style>
