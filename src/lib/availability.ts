export const WEEKDAYS = ["Mån", "Tis", "Ons", "Tor", "Fre"] as const;
export type DaySlot = { on: boolean; from: number; to: number }; // minutes from midnight
export const DAY_MIN = 7 * 60;
export const DAY_MAX = 18 * 60;

const pad = (n: number) => String(n).padStart(2, "0");
export const fmtTime = (m: number) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;

export function defaultWeek(): DaySlot[] {
  return WEEKDAYS.map(() => ({ on: false, from: 8 * 60, to: 16 * 60 }));
}

/** Text form stored in profiles.availability, readable by schools and admin. */
export function formatWeek(week: DaySlot[]): string {
  return week
    .map((d, i) => (d.on ? `${WEEKDAYS[i]} ${fmtTime(d.from)}–${fmtTime(d.to)}` : null))
    .filter(Boolean)
    .join(", ");
}

export function parseWeek(text: string | null | undefined): DaySlot[] {
  const week = defaultWeek();
  if (!text) return week;
  const re = /(Mån|Tis|Ons|Tor|Fre) (\d{2}):(\d{2})–(\d{2}):(\d{2})/g;
  for (const m of text.matchAll(re)) {
    const i = WEEKDAYS.indexOf(m[1] as (typeof WEEKDAYS)[number]);
    week[i] = { on: true, from: Number(m[2]) * 60 + Number(m[3]), to: Number(m[4]) * 60 + Number(m[5]) };
  }
  return week;
}
