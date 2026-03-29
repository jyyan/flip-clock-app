<script setup lang="ts">
import { ref } from "vue";
import FlipCard from "./FlipCard.vue";
import { useCountdown } from "../composables/useCountdown";

const { hours, minutes, seconds, isRunning, set, start, pause, reset } = useCountdown();

const inputH = ref(0);
const inputM = ref(5);
const inputS = ref(0);

const pad = (n: number) => n.toString().padStart(2, "0");

function handleStart() {
  if (!isRunning.value) {
    if (hours.value === 0 && minutes.value === 0 && seconds.value === 0) {
      set(inputH.value, inputM.value, inputS.value);
    }
    start();
  } else {
    pause();
  }
}

// Track previous digits for flip animation
const prevH1 = ref("0");
const prevH2 = ref("0");
const prevM1 = ref("0");
const prevM2 = ref("5");
const prevS1 = ref("0");
const prevS2 = ref("0");

let last = { h1: "0", h2: "0", m1: "0", m2: "5", s1: "0", s2: "0" };

setInterval(() => {
  const h = pad(hours.value);
  const m = pad(minutes.value);
  const s = pad(seconds.value);
  const cur = { h1: h[0], h2: h[1], m1: m[0], m2: m[1], s1: s[0], s2: s[1] };
  if (cur.h1 !== last.h1) prevH1.value = last.h1;
  if (cur.h2 !== last.h2) prevH2.value = last.h2;
  if (cur.m1 !== last.m1) prevM1.value = last.m1;
  if (cur.m2 !== last.m2) prevM2.value = last.m2;
  if (cur.s1 !== last.s1) prevS1.value = last.s1;
  if (cur.s2 !== last.s2) prevS2.value = last.s2;
  last = cur;
}, 200);
</script>

<template>
  <div class="countdown">
    <div class="countdown__display">
      <div class="countdown__group">
        <FlipCard :digit="pad(hours)[0]" :prev-digit="prevH1" />
        <FlipCard :digit="pad(hours)[1]" :prev-digit="prevH2" />
      </div>
      <div class="countdown__colon">
        <span class="countdown__dot"></span>
        <span class="countdown__dot"></span>
      </div>
      <div class="countdown__group">
        <FlipCard :digit="pad(minutes)[0]" :prev-digit="prevM1" />
        <FlipCard :digit="pad(minutes)[1]" :prev-digit="prevM2" />
      </div>
      <div class="countdown__colon">
        <span class="countdown__dot"></span>
        <span class="countdown__dot"></span>
      </div>
      <div class="countdown__group">
        <FlipCard :digit="pad(seconds)[0]" :prev-digit="prevS1" />
        <FlipCard :digit="pad(seconds)[1]" :prev-digit="prevS2" />
      </div>
    </div>

    <div v-if="!isRunning && hours === 0 && minutes === 0 && seconds === 0" class="countdown__input">
      <label>
        <input v-model.number="inputH" type="number" min="0" max="99" /> h
      </label>
      <label>
        <input v-model.number="inputM" type="number" min="0" max="59" /> m
      </label>
      <label>
        <input v-model.number="inputS" type="number" min="0" max="59" /> s
      </label>
    </div>

    <div class="countdown__controls">
      <button class="countdown__btn" @click="handleStart">
        {{ isRunning ? "Pause" : "Start" }}
      </button>
      <button class="countdown__btn countdown__btn--secondary" @click="reset">
        Reset
      </button>
    </div>
  </div>
</template>

<style scoped>
.countdown {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 24px;
}

.countdown__display {
  display: flex;
  align-items: center;
  gap: 6px;
}

.countdown__group {
  display: flex;
  gap: 6px;
}

.countdown__colon {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 0 6px;
  height: var(--card-height);
}

.countdown__dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--text-digit);
  opacity: 0.5;
}

.countdown__input {
  display: flex;
  gap: 12px;
  align-items: center;
  color: var(--text-secondary);
  font-size: 0.9rem;
}

.countdown__input input {
  width: 52px;
  padding: 6px 8px;
  border-radius: 6px;
  border: 1px solid var(--border-color);
  background: var(--surface-elevated);
  color: var(--text-primary);
  font-size: 1rem;
  text-align: center;
}

.countdown__controls {
  display: flex;
  gap: 12px;
}

.countdown__btn {
  padding: 10px 28px;
  border-radius: 8px;
  background: var(--accent-highlight);
  color: #fff;
  font-weight: 600;
  font-size: 0.95rem;
  transition: opacity 0.2s;
}

.countdown__btn:hover {
  opacity: 0.85;
}

.countdown__btn--secondary {
  background: var(--surface-elevated);
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
}
</style>
