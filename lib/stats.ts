import type { Session } from "@/lib/types";

const dayMs = 24 * 60 * 60 * 1000;

export function isSameLocalDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function minutesToday(sessions: Session[]) {
  const now = new Date();
  return sessions.filter((session) => isSameLocalDay(new Date(session.date), now)).reduce((sum, session) => sum + session.actualMinutes, 0);
}

export function minutesThisWeek(sessions: Session[]) {
  const now = new Date();
  const start = startOfDay(new Date(now.getTime() - 6 * dayMs));
  return sessions.filter((session) => new Date(session.date) >= start).reduce((sum, session) => sum + session.actualMinutes, 0);
}

export function currentStreak(sessions: Session[]) {
  const days = new Set(sessions.map((session) => startOfDay(new Date(session.date)).getTime()));
  let streak = 0;
  let cursor = startOfDay(new Date()).getTime();
  while (days.has(cursor)) {
    streak += 1;
    cursor -= dayMs;
  }
  return streak;
}

export function dailyMinutes(sessions: Session[], days = 30) {
  const today = startOfDay(new Date());
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(today.getTime() - (days - index - 1) * dayMs);
    const minutes = sessions
      .filter((session) => isSameLocalDay(new Date(session.date), date))
      .reduce((sum, session) => sum + session.actualMinutes, 0);
    return { date: `${date.getMonth() + 1}/${date.getDate()}`, minutes };
  });
}

export function distribution(sessions: Session[], key: "skillFocus" | "sessionType") {
  const counts = new Map<string, number>();
  sessions.forEach((session) => counts.set(session[key], (counts.get(session[key]) ?? 0) + (key === "skillFocus" ? session.actualMinutes : 1)));
  return Array.from(counts, ([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}
