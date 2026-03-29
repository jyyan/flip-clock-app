<script setup lang="ts">
import { onMounted, onUnmounted } from "vue";
import type { Alarm } from "../types";
import { useAudio } from "../composables/useAudio";

defineProps<{
  alarm: Alarm;
}>();

const emit = defineEmits<{
  dismiss: [];
  snooze: [];
}>();

const pad = (n: number) => n.toString().padStart(2, "0");

const { playAlarmSound, stopSound } = useAudio();

let soundInterval: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  playAlarmSound();
  // Repeat alarm sound every 3 seconds
  soundInterval = setInterval(playAlarmSound, 3000);
});

onUnmounted(() => {
  stopSound();
  if (soundInterval) clearInterval(soundInterval);
});
</script>

<template>
  <Transition name="overlay">
    <div class="alarm-overlay">
      <div class="alarm-overlay__backdrop"></div>
      <div class="alarm-overlay__content">
        <div class="alarm-overlay__icon">
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <path d="M24 44C35 44 44 35 44 24C44 13 35 4 24 4C13 4 4 13 4 24C4 35 13 44 24 44Z" stroke="currentColor" stroke-width="2.5"/>
            <path d="M24 12V24L32 28" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M4 4L12 10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
            <path d="M44 4L36 10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
          </svg>
        </div>
        <div class="alarm-overlay__time">
          {{ pad(alarm.time.hour) }}:{{ pad(alarm.time.minute) }}
        </div>
        <div class="alarm-overlay__label">{{ alarm.label }}</div>
        <div class="alarm-overlay__buttons">
          <button class="alarm-overlay__btn alarm-overlay__btn--snooze" @click="emit('snooze')">
            Snooze (5 min)
          </button>
          <button class="alarm-overlay__btn alarm-overlay__btn--dismiss" @click="emit('dismiss')">
            Dismiss
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.alarm-overlay {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
}

.alarm-overlay__backdrop {
  position: absolute;
  inset: 0;
  background: rgba(10, 10, 20, 0.85);
  backdrop-filter: blur(8px);
}

.alarm-overlay__content {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 48px 60px;
  animation: pulse-glow 2s ease-in-out infinite;
}

.alarm-overlay__icon {
  color: var(--accent-highlight);
  animation: ring 0.5s ease-in-out infinite alternate;
}

.alarm-overlay__time {
  font-family: "JetBrains Mono", monospace;
  font-size: 5rem;
  font-weight: 700;
  color: #fff;
  font-variant-numeric: tabular-nums;
  text-shadow: 0 0 40px rgba(233, 69, 96, 0.5);
  animation: pulse-text 2s ease-in-out infinite;
}

.alarm-overlay__label {
  font-size: 1.2rem;
  color: var(--text-secondary);
  letter-spacing: 0.05em;
}

.alarm-overlay__buttons {
  display: flex;
  gap: 16px;
  margin-top: 20px;
}

.alarm-overlay__btn {
  padding: 14px 32px;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  transition: transform 0.15s, opacity 0.2s;
}

.alarm-overlay__btn:hover {
  transform: scale(1.04);
}

.alarm-overlay__btn:active {
  transform: scale(0.97);
}

.alarm-overlay__btn--snooze {
  background: var(--surface-elevated);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
}

.alarm-overlay__btn--dismiss {
  background: var(--accent-highlight);
  color: #fff;
}

/* Animations */
@keyframes pulse-text {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.85;
    transform: scale(1.03);
  }
}

@keyframes pulse-glow {
  0%, 100% {
    filter: drop-shadow(0 0 20px rgba(233, 69, 96, 0.15));
  }
  50% {
    filter: drop-shadow(0 0 40px rgba(233, 69, 96, 0.35));
  }
}

@keyframes ring {
  0% { transform: rotate(-8deg); }
  100% { transform: rotate(8deg); }
}

/* Transition */
.overlay-enter-active,
.overlay-leave-active {
  transition: opacity 0.4s ease;
}

.overlay-enter-from,
.overlay-leave-to {
  opacity: 0;
}
</style>
