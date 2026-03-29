<script setup lang="ts">
import { ref } from "vue";
import AlarmItem from "./AlarmItem.vue";
import { useAlarm } from "../composables/useAlarm";
import type { RepeatType } from "../types";

const { alarms, addAlarm, removeAlarm, toggleAlarm } = useAlarm();

const showForm = ref(false);
const newHour = ref(8);
const newMinute = ref(0);
const newLabel = ref("");
const newRepeat = ref<RepeatType>("once");
const newDays = ref<number[]>([]);

const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toggleDay(day: number) {
  const idx = newDays.value.indexOf(day);
  if (idx >= 0) {
    newDays.value.splice(idx, 1);
  } else {
    newDays.value.push(day);
  }
}

function handleAdd() {
  addAlarm(newHour.value, newMinute.value, newLabel.value, newRepeat.value, [...newDays.value]);
  // Reset form
  newLabel.value = "";
  newRepeat.value = "once";
  newDays.value = [];
  showForm.value = false;
}

function handleCancel() {
  showForm.value = false;
  newLabel.value = "";
  newRepeat.value = "once";
  newDays.value = [];
}

const pad = (n: number) => n.toString().padStart(2, "0");
</script>

<template>
  <div class="alarm-mgr">
    <!-- Header -->
    <div class="alarm-mgr__header">
      <h2 class="alarm-mgr__title">Alarms</h2>
      <button
        class="alarm-mgr__add-btn"
        :class="{ 'alarm-mgr__add-btn--active': showForm }"
        @click="showForm ? handleCancel() : (showForm = true)"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M10 4V16M4 10H16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </button>
    </div>

    <!-- Add form -->
    <Transition name="slide-down">
      <div v-if="showForm" class="alarm-form">
        <!-- Time picker -->
        <div class="alarm-form__time">
          <div class="alarm-form__time-group">
            <button class="alarm-form__spinner" @click="newHour = (newHour + 1) % 24">
              <svg width="12" height="8" viewBox="0 0 12 8"><path d="M1 6L6 1L11 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <span class="alarm-form__time-digit">{{ pad(newHour) }}</span>
            <button class="alarm-form__spinner" @click="newHour = (newHour + 23) % 24">
              <svg width="12" height="8" viewBox="0 0 12 8"><path d="M1 2L6 7L11 2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
          </div>
          <span class="alarm-form__time-sep">:</span>
          <div class="alarm-form__time-group">
            <button class="alarm-form__spinner" @click="newMinute = (newMinute + 1) % 60">
              <svg width="12" height="8" viewBox="0 0 12 8"><path d="M1 6L6 1L11 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <span class="alarm-form__time-digit">{{ pad(newMinute) }}</span>
            <button class="alarm-form__spinner" @click="newMinute = (newMinute + 59) % 60">
              <svg width="12" height="8" viewBox="0 0 12 8"><path d="M1 2L6 7L11 2" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
          </div>
        </div>

        <!-- Label -->
        <input
          v-model="newLabel"
          type="text"
          placeholder="Label (e.g. Wake up)"
          class="alarm-form__label"
        />

        <!-- Repeat -->
        <div class="alarm-form__repeat">
          <button
            v-for="opt in (['once', 'daily', 'weekdays', 'custom'] as RepeatType[])"
            :key="opt"
            class="alarm-form__repeat-btn"
            :class="{ 'alarm-form__repeat-btn--active': newRepeat === opt }"
            @click="newRepeat = opt"
          >
            {{ opt === 'once' ? 'Once' : opt === 'daily' ? 'Daily' : opt === 'weekdays' ? 'Weekdays' : 'Custom' }}
          </button>
        </div>

        <!-- Custom days -->
        <Transition name="fade">
          <div v-if="newRepeat === 'custom'" class="alarm-form__days">
            <button
              v-for="(label, idx) in dayLabels"
              :key="idx"
              class="alarm-form__day"
              :class="{ 'alarm-form__day--active': newDays.includes(idx) }"
              @click="toggleDay(idx)"
            >
              {{ label }}
            </button>
          </div>
        </Transition>

        <!-- Actions -->
        <div class="alarm-form__actions">
          <button class="alarm-form__cancel" @click="handleCancel">Cancel</button>
          <button class="alarm-form__save" @click="handleAdd">Save</button>
        </div>
      </div>
    </Transition>

    <!-- Alarm list -->
    <div class="alarm-mgr__list">
      <TransitionGroup name="alarm-list">
        <AlarmItem
          v-for="alarm in alarms"
          :key="alarm.id"
          :alarm="alarm"
          @toggle="toggleAlarm"
          @remove="removeAlarm"
        />
      </TransitionGroup>
      <div v-if="alarms.length === 0" class="alarm-mgr__empty">
        No alarms yet
      </div>
    </div>
  </div>
</template>

<style scoped>
.alarm-mgr {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
  padding: 0 8px;
}

/* Header */
.alarm-mgr__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.alarm-mgr__title {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text-primary);
}

.alarm-mgr__add-btn {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--accent-highlight);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.3s, background 0.2s;
}

.alarm-mgr__add-btn--active {
  transform: rotate(45deg);
  background: var(--text-secondary);
}

/* Form */
.alarm-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px;
  border-radius: 14px;
  background: var(--surface-elevated);
  border: 1px solid var(--border-color);
}

.alarm-form__time {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.alarm-form__time-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.alarm-form__spinner {
  padding: 4px 12px;
  color: var(--text-secondary);
  border-radius: 6px;
  transition: color 0.2s, background 0.2s;
}

.alarm-form__spinner:hover {
  color: var(--text-primary);
  background: rgba(255, 255, 255, 0.05);
}

.alarm-form__time-digit {
  font-family: "JetBrains Mono", monospace;
  font-size: 2.8rem;
  font-weight: 700;
  color: var(--text-digit);
  font-variant-numeric: tabular-nums;
  line-height: 1;
}

.alarm-form__time-sep {
  font-size: 2.4rem;
  font-weight: 700;
  color: var(--text-secondary);
  padding-bottom: 4px;
}

.alarm-form__label {
  padding: 10px 14px;
  border-radius: 8px;
  border: 1px solid var(--border-color);
  background: rgba(255, 255, 255, 0.04);
  color: var(--text-primary);
  font-size: 0.9rem;
  outline: none;
  transition: border-color 0.2s;
}

.alarm-form__label:focus {
  border-color: var(--accent-highlight);
}

.alarm-form__label::placeholder {
  color: var(--text-secondary);
}

.alarm-form__repeat {
  display: flex;
  gap: 6px;
}

.alarm-form__repeat-btn {
  flex: 1;
  padding: 7px 0;
  border-radius: 8px;
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--text-secondary);
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid transparent;
  transition: all 0.2s;
}

.alarm-form__repeat-btn--active {
  color: #fff;
  background: var(--accent-highlight);
  border-color: var(--accent-highlight);
}

.alarm-form__days {
  display: flex;
  gap: 4px;
  justify-content: center;
}

.alarm-form__day {
  width: 40px;
  height: 32px;
  border-radius: 8px;
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-secondary);
  background: rgba(255, 255, 255, 0.04);
  transition: all 0.2s;
}

.alarm-form__day--active {
  color: #fff;
  background: var(--accent-highlight);
}

.alarm-form__actions {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
}

.alarm-form__cancel {
  padding: 8px 20px;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 500;
  color: var(--text-secondary);
  transition: color 0.2s;
}

.alarm-form__cancel:hover {
  color: var(--text-primary);
}

.alarm-form__save {
  padding: 8px 24px;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 600;
  background: var(--accent-highlight);
  color: #fff;
  transition: opacity 0.2s;
}

.alarm-form__save:hover {
  opacity: 0.85;
}

/* List */
.alarm-mgr__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 320px;
  overflow-y: auto;
  padding-right: 4px;
}

.alarm-mgr__list::-webkit-scrollbar {
  width: 4px;
}

.alarm-mgr__list::-webkit-scrollbar-thumb {
  background: var(--border-color);
  border-radius: 2px;
}

.alarm-mgr__empty {
  text-align: center;
  color: var(--text-secondary);
  padding: 40px 0;
  font-size: 0.9rem;
}

/* Transitions */
.slide-down-enter-active,
.slide-down-leave-active {
  transition: all 0.3s ease;
  overflow: hidden;
}

.slide-down-enter-from,
.slide-down-leave-to {
  opacity: 0;
  max-height: 0;
  padding-top: 0;
  padding-bottom: 0;
  margin-top: -8px;
}

.slide-down-enter-to,
.slide-down-leave-from {
  max-height: 400px;
}

.alarm-list-enter-active,
.alarm-list-leave-active {
  transition: all 0.3s ease;
}

.alarm-list-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.alarm-list-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

.alarm-list-move {
  transition: transform 0.3s ease;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
