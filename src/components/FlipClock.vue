<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from "vue";
import FlipCard from "./FlipCard.vue";
import { useSettings } from "../stores/settings";

const { settings } = useSettings();

const now = ref(new Date());
let timer: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  // Sync to the start of the next second for precision
  const msToNextSec = 1000 - now.value.getMilliseconds();
  setTimeout(() => {
    now.value = new Date();
    timer = setInterval(() => {
      now.value = new Date();
    }, 1000);
  }, msToNextSec);
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
});

const pad = (n: number) => n.toString().padStart(2, "0");

const WEEKDAY_LABELS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// Current digits
const hoursStr = computed(() => {
  const h = now.value.getHours();
  return settings.value.use24Hour ? pad(h) : pad(h % 12 || 12);
});
const minutesStr = computed(() => pad(now.value.getMinutes()));
const secondsStr = computed(() => pad(now.value.getSeconds()));

// Split into individual digits
const h1 = computed(() => hoursStr.value[0]);
const h2 = computed(() => hoursStr.value[1]);
const m1 = computed(() => minutesStr.value[0]);
const m2 = computed(() => minutesStr.value[1]);
const s1 = computed(() => secondsStr.value[0]);
const s2 = computed(() => secondsStr.value[1]);

// Previous digits (track with refs)
const prevH1 = ref(h1.value);
const prevH2 = ref(h2.value);
const prevM1 = ref(m1.value);
const prevM2 = ref(m2.value);
const prevS1 = ref(s1.value);
const prevS2 = ref(s2.value);

// Watch and update previous digits
let lastDigits = {
  h1: h1.value, h2: h2.value,
  m1: m1.value, m2: m2.value,
  s1: s1.value, s2: s2.value,
};

const trackInterval = setInterval(() => {
  const cur = { h1: h1.value, h2: h2.value, m1: m1.value, m2: m2.value, s1: s1.value, s2: s2.value };
  if (cur.h1 !== lastDigits.h1) prevH1.value = lastDigits.h1;
  if (cur.h2 !== lastDigits.h2) prevH2.value = lastDigits.h2;
  if (cur.m1 !== lastDigits.m1) prevM1.value = lastDigits.m1;
  if (cur.m2 !== lastDigits.m2) prevM2.value = lastDigits.m2;
  if (cur.s1 !== lastDigits.s1) prevS1.value = lastDigits.s1;
  if (cur.s2 !== lastDigits.s2) prevS2.value = lastDigits.s2;
  lastDigits = cur;
}, 200);

onUnmounted(() => clearInterval(trackInterval));

// Date display
const dateStr = computed(() => {
  const d = now.value;
  const y = d.getFullYear();
  const mo = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const weekday = WEEKDAY_LABELS[d.getDay()];
  return `${y} / ${mo} / ${day}　${weekday}`;
});

const ampm = computed(() => {
  if (settings.value.use24Hour) return "";
  return now.value.getHours() >= 12 ? "PM" : "AM";
});
</script>

<template>
  <div class="flip-clock-wrapper">
    <!-- Date row -->
    <div class="flip-clock__date">{{ dateStr }}</div>

    <!-- Clock row -->
    <div class="flip-clock">
      <!-- Hours -->
      <div class="flip-clock__group">
        <FlipCard :digit="h1" :prev-digit="prevH1" />
        <FlipCard :digit="h2" :prev-digit="prevH2" />
      </div>

      <!-- Colon -->
      <div class="flip-clock__colon">
        <span class="flip-clock__dot"></span>
        <span class="flip-clock__dot"></span>
      </div>

      <!-- Minutes -->
      <div class="flip-clock__group">
        <FlipCard :digit="m1" :prev-digit="prevM1" />
        <FlipCard :digit="m2" :prev-digit="prevM2" />
      </div>

      <!-- Seconds -->
      <template v-if="settings.showSeconds">
        <div class="flip-clock__colon">
          <span class="flip-clock__dot"></span>
          <span class="flip-clock__dot"></span>
        </div>
        <div class="flip-clock__group">
          <FlipCard :digit="s1" :prev-digit="prevS1" />
          <FlipCard :digit="s2" :prev-digit="prevS2" />
        </div>
      </template>

      <!-- AM/PM -->
      <span v-if="ampm" class="flip-clock__ampm">{{ ampm }}</span>
    </div>
  </div>
</template>

<style scoped>
.flip-clock-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.flip-clock__date {
  font-size: 0.95rem;
  font-weight: 400;
  color: var(--text-primary);
  letter-spacing: 0.08em;
  opacity: 0.85;
}

.flip-clock {
  display: flex;
  align-items: center;
  gap: 6px;
}

.flip-clock__group {
  display: flex;
  gap: 6px;
}

/* Colon: two dots with breathing animation */
.flip-clock__colon {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 0 6px;
  height: var(--card-height);
}

.flip-clock__dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--text-digit);
  opacity: 0.7;
  animation: breathe 2s ease-in-out infinite;
}

.flip-clock__dot:nth-child(2) {
  animation-delay: 0.15s;
}

.flip-clock__ampm {
  font-family: "JetBrains Mono", monospace;
  font-size: 1.1rem;
  font-weight: 700;
  color: var(--text-secondary);
  margin-left: 8px;
  align-self: flex-end;
  padding-bottom: 10px;
}

@keyframes breathe {
  0%, 100% {
    opacity: 0.7;
    transform: scale(1);
  }
  50% {
    opacity: 0.25;
    transform: scale(0.85);
  }
}
</style>
