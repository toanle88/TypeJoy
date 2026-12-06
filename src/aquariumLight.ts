export type LightSchedule = { start: number; end: number };

const minutesPerDay = 1440;
const transitionMinutes = 25;
export const defaultLightSchedule: LightSchedule = { start: 8 * 60, end: 20 * 60 };

export function validSchedule({start,end}: LightSchedule) {
  return Number.isInteger(start) && Number.isInteger(end)
    && start >= 0 && end >= 0 && start < minutesPerDay && end < minutesPerDay && start !== end;
}

function localMinute(date: Date) {
  return date.getHours() * 60 + date.getMinutes() + date.getSeconds() / 60;
}

export function aquariumLight(time: number, manual: boolean, schedule?: LightSchedule) {
  if (!schedule) return Number(manual);
  const minute = localMinute(new Date(time));
  const elapsed = (minute - schedule.start + minutesPerDay) % minutesPerDay;
  const dayLength = (schedule.end - schedule.start + minutesPerDay) % minutesPerDay;
  const transition = Math.min(transitionMinutes, dayLength / 2);
  return Math.max(0, Math.min(1, elapsed / transition, (dayLength - elapsed) / transition));
}

export function daylightMinutes(from: number, until: number, schedule: LightSchedule) {
  const hours = schedule.start < schedule.end ? [[schedule.start, schedule.end]]
    : [[0, schedule.end], [schedule.start, minutesPerDay]];
  const prefix = (time: number) => {
    const date = new Date(time);
    const day = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
    const minute = localMinute(date);
    return hours.reduce((total, [start,end]) => total + day * (end - start) + Math.max(0, Math.min(minute,end) - start), 0);
  };
  return Math.max(0, Math.min((until - from) / 60000, prefix(until) - prefix(from)));
}

export function clockLabel(minutes: number) {
  return String(Math.floor(minutes / 60)).padStart(2,"0") + ":" + String(minutes % 60).padStart(2,"0");
}
