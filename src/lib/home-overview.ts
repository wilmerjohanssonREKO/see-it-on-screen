import { parseWeek } from "./availability";

export type HomeAssignment = {
  id: string; subject: string; assignment_date: string; start_time: string;
  end_time: string; status: string; completed: boolean;
  assigned_to_me?: boolean; application_status?: string | null;
  school_name?: string; substitute_name?: string | null; applicant_count?: number;
};

export function stockholmNow(date = new Date()) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Stockholm", year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
  }).format(date);
}

const start = (a: HomeAssignment) => `${a.assignment_date} ${a.start_time.padEnd(8, ":00")}`;
const end = (a: HomeAssignment) => `${a.assignment_date} ${a.end_time.padEnd(8, ":00")}`;
const nearest = (a: HomeAssignment, b: HomeAssignment) => start(a).localeCompare(start(b)) || a.id.localeCompare(b.id);
const minutes = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

export function fitsAvailability(a: HomeAssignment, availability: string | null | undefined) {
  const weekday = (new Date(`${a.assignment_date}T12:00:00Z`).getUTCDay() + 6) % 7;
  const slot = parseWeek(availability)[weekday];
  return !!slot?.on && minutes(a.start_time) >= slot.from && minutes(a.end_time) <= slot.to;
}

export function substituteOverview(rows: HomeAssignment[], subjects: string[], availability: string | null | undefined, now: string) {
  const future = rows.filter(a => !a.completed && start(a) > now).sort(nearest);
  const assigned = future.filter(a => a.assigned_to_me);
  const applications = future.filter(a => !a.assigned_to_me && a.status === "open" && a.application_status === "pending");
  const booked = rows.filter(a => a.assigned_to_me && !a.completed && end(a) > now);
  const score = (a: HomeAssignment) => Number(fitsAvailability(a, availability)) * 2 + Number(subjects.includes(a.subject));
  const recommended = future.filter(a => a.status === "open" && !a.assigned_to_me &&
    (!a.application_status || a.application_status === "withdrawn") &&
    !booked.some(b => start(a) < end(b) && end(a) > start(b)))
    .sort((a, b) => score(b) - score(a) || nearest(a, b));
  return { assigned, applications, recommended };
}

export function schoolOverview(rows: HomeAssignment[], now: string) {
  const future = rows.filter(a => !a.completed && start(a) > now && a.status !== "expired").sort(nearest);
  return {
    upcoming: future,
    needsSelection: future.filter(a => a.status === "open" && (a.applicant_count ?? 0) > 0),
  };
}