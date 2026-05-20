"use client";

import { AppShell } from "@/components/app-shell";
import { IdeaForge } from "@/components/idea-forge";

export default function IdeasPage() {
  return (
    <AppShell activePage="ideas">
      <IdeaForge />
    </AppShell>
  );
}
