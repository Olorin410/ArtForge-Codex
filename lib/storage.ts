"use client";

import { defaultSettings, seedIdeas, seedSessions } from "@/lib/seed";
import type { Idea, Session, Settings } from "@/lib/types";

const sessionsKey = "artforge:sessions";
const ideasKey = "artforge:ideas";
const settingsKey = "artforge:settings";

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  const value = window.localStorage.getItem(key);
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  window.localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new Event("artforge-storage"));
}

export function getSessions() {
  return read<Session[]>(sessionsKey, seedSessions);
}

export function saveSessions(sessions: Session[]) {
  write(sessionsKey, sessions);
}

export function addSession(session: Session) {
  saveSessions([session, ...getSessions()]);
}

export function getIdeas() {
  return read<Idea[]>(ideasKey, seedIdeas);
}

export function saveIdeas(ideas: Idea[]) {
  write(ideasKey, ideas);
}

export function addIdea(idea: Idea) {
  saveIdeas([idea, ...getIdeas()]);
}

export function getSettings() {
  return read<Settings>(settingsKey, defaultSettings);
}

export function saveSettings(settings: Settings) {
  write(settingsKey, settings);
}

export function exportArtForgeData() {
  return {
    sessions: getSessions(),
    ideas: getIdeas(),
    settings: getSettings(),
    exportedAt: new Date().toISOString()
  };
}

export function importArtForgeData(data: Partial<{ sessions: Session[]; ideas: Idea[]; settings: Settings }>) {
  if (Array.isArray(data.sessions)) saveSessions(data.sessions);
  if (Array.isArray(data.ideas)) saveIdeas(data.ideas);
  if (data.settings) saveSettings({ ...defaultSettings, ...data.settings });
}
