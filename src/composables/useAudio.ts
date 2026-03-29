import { ref } from "vue";

export function useAudio() {
  const isPlaying = ref(false);
  let audioContext: AudioContext | null = null;
  let oscillator: OscillatorNode | null = null;

  function playBeep(frequency = 880, duration = 200) {
    if (!audioContext) {
      audioContext = new AudioContext();
    }

    oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = "sine";
    gainNode.gain.value = 0.3;

    oscillator.start();
    isPlaying.value = true;

    setTimeout(() => {
      oscillator?.stop();
      isPlaying.value = false;
    }, duration);
  }

  function playAlarmSound() {
    const pattern = [880, 0, 880, 0, 1100, 0, 1100];
    let i = 0;
    const interval = setInterval(() => {
      if (i >= pattern.length) {
        clearInterval(interval);
        isPlaying.value = false;
        return;
      }
      if (pattern[i] > 0) {
        playBeep(pattern[i], 150);
      }
      i++;
    }, 200);
  }

  function stopSound() {
    if (oscillator) {
      try {
        oscillator.stop();
      } catch {
        // already stopped
      }
    }
    isPlaying.value = false;
  }

  return { isPlaying, playBeep, playAlarmSound, stopSound };
}
