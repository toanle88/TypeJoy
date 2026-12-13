import { MAX_TANKS, makeTankEntry, starterTank, type TankEntry } from "./aquariumData";
import { useSyncExternalStore } from "react";
import { lessons, type Kind, type Lesson } from "./content";

export type Result = {
  id: string;
  lessonId: string;
  kind?: Kind;
  title: string;
  day: string;
  seconds: number;
  wpm: number;
  accuracy: number;
  mistakes: Record<string, number>;
  words: Record<string, number>;
  count: number;
  stars: number;
};
export type Draft = {
  validated?: boolean;
  lessonId: string;
  line: number;
  value: string;
  seconds: number;
  mistakes: Record<string, number>;
  words: Record<string, number>;
  attempts: number;
  wrong: number;
  stamp: string;
};
export type Profile = {
  tanks: TankEntry[];
  activeTankId: string;
  id: string;
  name: string;
  age: number;
  goal: number;
  stars: number;
  history: Result[];
  draft?: Draft;
  custom: Lesson[];
  owned: string[];
  pet: string;
  outfit: string;
  decor: string;
  activity: Record<string, number>;
};
type Data = { version: 1; active: string; profiles: Profile[]; sound: boolean };
export const dayKey = (date = new Date()) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
export const dayIndex = () =>
  Math.floor(Date.parse(dayKey() + "T00:00:00Z") / 86400000);
const starterEntry = () => makeTankEntry("Bể cá của bé", starterTank);
function normalizeTanks(p: Profile): Profile {
  const valid = (Array.isArray(p.tanks) ? p.tanks : []).filter(entry =>
    entry && typeof entry.id === "string" && typeof entry.name === "string" && !!entry.tank
    && Array.isArray(entry.tank.fish)).slice(0, MAX_TANKS);
  const tanks = valid.length ? valid
    : [makeTankEntry("Bể cá của bé", (p as Profile & { aquarium?: unknown }).aquarium as TankEntry["tank"] || starterTank)];
  if (!tanks.some(entry => Array.isArray(entry.tank.fish)))
    tanks[0] = { ...tanks[0], tank: starterTank };
  delete (p as Profile & { aquarium?: unknown }).aquarium;
  return { ...p, tanks, activeTankId: tanks.some(entry => entry.id === p.activeTankId) ? p.activeTankId : tanks[0].id };
}
export const makeProfile = (name: string, age: number): Profile => {
  const entry = starterEntry();
  return {
  id: crypto.randomUUID(),
  name,
  age,
  goal: 10,
  stars: 0,
  tanks: [entry],
  activeTankId: entry.id,
  history: [],
  custom: [],
  owned: ["rabbit"],
  pet: "rabbit",
  outfit: "",
  decor: "",
  activity: {},
  };
};
const KEY = "be-vui-go-chu-v1";
function initial(): Data {
  const p = makeProfile("Bé Mầm", 7);
  return { version: 1, active: p.id, profiles: [p], sound: true };
}
function read(): Data | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "null");
    if (
      v?.version === 1 &&
      Array.isArray(v.profiles) &&
      v.profiles.some((p: Profile) => p.id === v.active)
    )
      return { ...v, profiles: v.profiles.map((p: Profile) => normalizeTanks(p)) };
  } catch {}
  return null;
}
let state: Data = read() || initial();
const listeners = new Set<() => void>();
export function change(fn: (state: Data) => Data) {
  state = fn(read() || state);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    window.dispatchEvent(new CustomEvent("storage-failed"));
  }
  listeners.forEach((f) => f());
}
window.addEventListener("storage", (e) => {
  if (e.key === KEY) {
    state = read() || state;
    listeners.forEach((f) => f());
  }
});
export function updateProfile(id: string, fn: (p: Profile) => Profile) {
  change((s) => ({
    ...s,
    profiles: s.profiles.map((p) => (p.id === id ? fn(p) : p)),
  }));
}
const subscribe = (f: () => void) => {
  listeners.add(f);
  return () => {
    listeners.delete(f);
  };
};
export const useData = () => useSyncExternalStore(subscribe, () => state);
export const allLessons = (p: Profile) => [...p.custom, ...lessons];
export const kindNames: Record<Kind, string> = {
  keys: "Làm quen bàn phím",
  word: "Từ vựng",
  sentence: "Câu ngắn",
  poem: "Thơ thiếu nhi",
  prose: "Văn hay",
  proverb: "Lời hay ý đẹp",
  story: "Truyện ngắn",
  dictation: "Nghe và gõ",
};
export const levelNames = [
  "Chữ cái và chữ số",
  "Từ đơn giản",
  "Từ có dấu",
  "Câu ngắn",
  "Thơ ngắn",
  "Đoạn văn",
  "Truyện ngắn",
  "Nghe và gõ",
];
export const streak = (p: Profile) => {
  const days = new Set(p.history.map((h) => h.day));
  const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(dayKey(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
};
export function earnedBadges(history: Result[]): string[] {
  const days = [
    ...new Set(history.map((r) => Date.parse(r.day + "T00:00:00Z") / 86400000)),
  ].sort((a, b) => a - b);
  let run = 0,
    longest = 0;
  days.forEach((d, i) => {
    run = i > 0 && d === days[i - 1] + 1 ? run + 1 : 1;
    longest = Math.max(run, longest);
  });
  const names: string[] = [];
  if (history.length) names.push("Phím gõ đầu tiên");
  if (
    history.some(
      (r) =>
        r.kind === "poem" ||
        r.kind === "prose" ||
        /^(poem|prose)-/.test(r.lessonId),
    )
  )
    names.push("Bạn của trang sách");
  if (longest >= 3) names.push("Chăm chỉ mỗi ngày");
  if (history.length >= 10) names.push("Đôi tay khéo léo");
  return names;
}
export function suggested(p: Profile): Lesson {
  const complete = new Set(p.history.map((h) => h.lessonId));
  const recent = p.history.slice(-5);
  if (!recent.length)
    return (
      lessons.find((l) => l.id === (p.age >= 10 ? "word-1" : "keys-1")) ||
      lessons[0]
    );
  const avg = recent.reduce((n, h) => n + h.accuracy, 0) / recent.length;
  const last =
    lessons.find((l) => l.id === recent.at(-1)?.lessonId)?.level || 1;
  const level = Math.min(
    8,
    Math.max(
      1,
      last + (avg >= 95 && recent.length >= 3 ? 1 : avg < 65 ? -1 : 0),
    ),
  );
  const pool = lessons.filter(
    (l) => l.level === level && p.age >= l.ageMin && p.age <= l.ageMax,
  );
  return (
    pool.find((l) => !complete.has(l.id)) ||
    lessons.find((l) => l.level === level && !complete.has(l.id)) ||
    lessons[0]
  );
}
export const daily = (kind: Kind) => {
  const items = lessons.filter((l) => l.kind === kind);
  return items[dayIndex() % items.length];
};
export const encouragement = [
  "Con đang tiến bộ từng ngày!",
  "Tuyệt vời! Con đã hoàn thành bài học.",
  "Chậm mà chắc, cố lên nhé!",
  "Mỗi lần luyện tập là một bước tiến mới.",
];
export function chime(enabled: boolean) {
  if (!enabled) return;
  try {
    const ctx = new AudioContext();
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const o = ctx.createOscillator(),
        g = ctx.createGain(),
        t = ctx.currentTime + i * 0.12;
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.045, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.24);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.25);
    });
    setTimeout(() => void ctx.close(), 900);
  } catch {}
}
export function say(text: string, rate: number, onError: (s: string) => void) {
  if (!("speechSynthesis" in window)) {
    onError("Trình duyệt này chưa hỗ trợ đọc thành tiếng.");
    return;
  }
  const voice = speechSynthesis
    .getVoices()
    .find((v) => /^vi([_-]|$)/i.test(v.lang));
  if (!voice) {
    onError(
      "Thiết bị chưa có giọng tiếng Việt. Hãy thêm giọng tiếng Việt trong cài đặt giọng nói của thiết bị, hoặc mở nội dung để đọc và gõ.",
    );
    return;
  }
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "vi-VN";
  u.voice = voice;
  u.rate = rate;
  u.onerror = (e) => {
    if (!["canceled", "interrupted"].includes(e.error))
      onError("Chưa phát được giọng đọc. Bé có thể nghe lại hoặc mở nội dung.");
  };
  speechSynthesis.speak(u);
}
export const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D");
export function go(path: string) {
  if (location.hash === "#" + path)
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  else location.hash = path;
}
export function useRoute() {
  return useSyncExternalStore(
    (f) => {
      window.addEventListener("hashchange", f);
      return () => window.removeEventListener("hashchange", f);
    },
    () => location.hash.slice(1) || "home",
  );
}
