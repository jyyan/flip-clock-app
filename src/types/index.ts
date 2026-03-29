export interface Alarm {
  id: string;
  hour: number;
  minute: number;
  enabled: boolean;
  label: string;
  repeat: WeekDay[];
}

export type WeekDay = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export interface CountdownState {
  hours: number;
  minutes: number;
  seconds: number;
  isRunning: boolean;
  totalSeconds: number;
  remainingSeconds: number;
}

export interface FlipCardProps {
  current: string;
  previous: string;
}

export type AppMode = "clock" | "countdown" | "alarm";

export interface AppSettings {
  use24Hour: boolean;
  showSeconds: boolean;
  alarms: Alarm[];
}
