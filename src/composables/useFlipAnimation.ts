import { ref, watch } from "vue";

export function useFlipAnimation(value: () => string) {
  const current = ref(value());
  const previous = ref(value());
  const flipping = ref(false);

  watch(value, (newVal) => {
    if (newVal !== current.value) {
      previous.value = current.value;
      current.value = newVal;
      flipping.value = true;

      setTimeout(() => {
        flipping.value = false;
      }, 600);
    }
  });

  return { current, previous, flipping };
}
