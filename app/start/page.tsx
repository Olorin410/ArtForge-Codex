"use client";

import { AppShell } from "@/components/app-shell";
import { StartSession } from "@/components/start-session";

export default function StartPage() {
  return (
    <AppShell activePage="session">
      <StartSession />
    </AppShell>
  );
}
