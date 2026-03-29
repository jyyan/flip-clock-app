<script setup lang="ts">
import { ref } from "vue";
import AlarmItem from "./AlarmItem.vue";
import { useAlarm } from "../composables/useAlarm";

const { alarms, addAlarm, removeAlarm, toggleAlarm } = useAlarm();

const newHour = ref(8);
const newMinute = ref(0);
const newLabel = ref("");

function handleAdd() {
  addAlarm(newHour.value, newMinute.value, newLabel.value);
  newLabel.value = "";
}
</script>

<template>
  <div class="alarm-manager">
    <div class="alarm-manager__form">
      <input v-model.number="newHour" type="number" min="0" max="23" class="alarm-manager__input" />
      <span class="alarm-manager__sep">:</span>
      <input v-model.number="newMinute" type="number" min="0" max="59" class="alarm-manager__input" />
      <input v-model="newLabel" type="text" placeholder="Label" class="alarm-manager__label-input" />
      <button class="alarm-manager__add" @click="handleAdd">+ Add</button>
    </div>

    <div class="alarm-manager__list">
      <AlarmItem
        v-for="alarm in alarms"
        :key="alarm.id"
        :alarm="alarm"
        @toggle="toggleAlarm"
        @remove="removeAlarm"
      />
      <div v-if="alarms.length === 0" class="alarm-manager__empty">
        No alarms set
      </div>
    </div>
  </div>
</template>

<style scoped>
.alarm-manager {
  display: flex;
  flex-direction: column;
  gap: 20px;
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
}

.alarm-manager__form {
  display: flex;
  align-items: center;
  gap: 8px;
}

.alarm-manager__input {
  width: 52px;
  padding: 8px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: var(--surface-elevated);
  color: var(--text-primary);
  font-size: 1.1rem;
  text-align: center;
}

.alarm-manager__sep {
  font-size: 1.2rem;
  font-weight: 700;
  color: var(--text-secondary);
}

.alarm-manager__label-input {
  flex: 1;
  padding: 8px 12px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: var(--surface-elevated);
  color: var(--text-primary);
  font-size: 0.9rem;
}

.alarm-manager__add {
  padding: 8px 16px;
  border-radius: 8px;
  background: var(--accent-highlight);
  color: #fff;
  font-weight: 600;
  font-size: 0.9rem;
  white-space: nowrap;
}

.alarm-manager__add:hover {
  opacity: 0.85;
}

.alarm-manager__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 280px;
  overflow-y: auto;
}

.alarm-manager__empty {
  text-align: center;
  color: var(--text-secondary);
  padding: 32px;
  font-size: 0.9rem;
}
</style>
