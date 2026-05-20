"use client";

import { AppShell } from "@/components/app-shell";
import { TodayDashboard } from "@/components/today-dashboard";

export default function Home() {
  return (
    <AppShell activePage="today">
      <TodayDashboard />
    </AppShell>
  );
}
