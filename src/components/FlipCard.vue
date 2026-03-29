<script setup lang="ts">
import { ref, watch, nextTick } from "vue";
import "../styles/flip-card.css";

const props = defineProps<{
  digit: string;
  prevDigit: string;
}>();

const isFlipping = ref(false);
const frontDigit = ref(props.digit);   // shown on flip-front (old)
const backDigit = ref(props.digit);    // shown on flip-back  (new)
const upperDigit = ref(props.digit);   // upper-static (new)
const lowerDigit = ref(props.digit);   // lower-static (old)

let flipTimer: ReturnType<typeof setTimeout> | null = null;

watch(
  () => props.digit,
  (newVal, oldVal) => {
    if (newVal === oldVal) return;

    // Cancel any in-progress flip
    if (flipTimer) {
      clearTimeout(flipTimer);
      flipTimer = null;
    }

    // Set up layers:
    // upper-static = new digit (revealed behind fold)
    // lower-static = old digit (visible until back unfolds)
    // flip-front   = old digit (folds down)
    // flip-back    = new digit (unfolds up)
    upperDigit.value = newVal;
    lowerDigit.value = oldVal ?? newVal;
    frontDigit.value = oldVal ?? newVal;
    backDigit.value = newVal;

    // Reset animation state, then trigger
    isFlipping.value = false;
    nextTick(() => {
      isFlipping.value = true;

      flipTimer = setTimeout(() => {
        isFlipping.value = false;
        // After animation, sync all layers to new digit
        lowerDigit.value = newVal;
        frontDigit.value = newVal;
        flipTimer = null;
      }, 600);
    });
  }
);
</script>

<template>
  <div class="flip-card" :class="{ 'is-flipping': isFlipping }">
    <!-- 1. Upper static: new digit, top half -->
    <div class="flip-card__upper-static">
      <span>{{ upperDigit }}</span>
    </div>

    <!-- 2. Lower static: old digit, bottom half -->
    <div class="flip-card__lower-static">
      <span>{{ lowerDigit }}</span>
    </div>

    <!-- 3. Flip front: old digit top half, folds down -->
    <div class="flip-card__flip-front">
      <span>{{ frontDigit }}</span>
    </div>

    <!-- 4. Flip back: new digit bottom half, unfolds up -->
    <div class="flip-card__flip-back">
      <span>{{ backDigit }}</span>
    </div>

    <!-- Center divider -->
    <div class="flip-card__divider"></div>
  </div>
</template>
