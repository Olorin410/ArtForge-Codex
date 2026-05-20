"use client";

import { AppShell } from "@/components/app-shell";
import { ProgressReview } from "@/components/progress-review";

export default function ProgressPage() {
  return (
    <AppShell activePage="progress">
      <ProgressReview />
    </AppShell>
  );
}
