"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { addIdea, addSession, getIdeas, getSessions, getSettings, saveIdeas, saveSettings, saveSessions } from "@/lib/storage";
import type { Idea, Session, Settings } from "@/lib/types";

export function useArtForge() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [settings, setSettings] = useState<Settings | null>(null);

  const refresh = useCallback(() => {
    setSessions(getSessions());
    setIdeas(getIdeas());
    setSettings(getSettings());
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener("artforge-storage", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("artforge-storage", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [refresh]);

  return useMemo(
    () => ({
      sessions,
      ideas,
      settings,
      addSession: (session: Session) => {
        addSession(session);
        refresh();
      },
      addIdea: (idea: Idea) => {
        addIdea(idea);
        refresh();
      },
      updateIdeas: (nextIdeas: Idea[]) => {
        saveIdeas(nextIdeas);
        refresh();
      },
      updateSessions: (nextSessions: Session[]) => {
        saveSessions(nextSessions);
        refresh();
      },
      updateSettings: (nextSettings: Settings) => {
        saveSettings(nextSettings);
        refresh();
      },
      refresh
    }),
    [ideas, refresh, sessions, settings]
  );
}
