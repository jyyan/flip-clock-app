export type RepeatType = "once" | "daily" | "weekdays" | "custom";

export interface Alarm {
  id: string;
  time: { hour: number; minute: number };
  label: string;
  enabled: boolean;
  repeat: RepeatType;
  days: readonly number[]; // 0=Sun, 1=Mon, ..., 6=Sat
}

export interface CountdownState {
  hours: number;
  minutes: number;
  seconds: number;
  isRunning: boolean;
  totalSeconds: number;
  remainingSeconds: number;
}

export type AppMode = "clock" | "countdown" | "alarm";

export interface AppSettings {
  use24Hour: boolean;
  showSeconds: boolean;
}
