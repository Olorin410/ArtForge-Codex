"use client";

import Link from "next/link";
import { ArrowRight, Flame, Hammer, Loader2, Timer, Zap } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PlanCard } from "@/components/plan-card";
import { useArtForge } from "@/hooks/use-artforge";
import { generateFallback } from "@/lib/fallback-generator";
import { currentStreak, minutesThisWeek, minutesToday } from "@/lib/stats";
import type { GeneratedPlan } from "@/lib/types";

export function TodayDashboard() {
  const { sessions, settings } = useArtForge();
  const [plan, setPlan] = useState<GeneratedPlan>(() => generateFallback({ generationType: "next-rep", timeAvailable: 20, skillFocus: "Hands", energyLevel: "Low", sessionType: "Quick Rep" }));
  const [loading, setLoading] = useState(false);

  const stats = useMemo(
    () => ({
      today: minutesToday(sessions),
      week: minutesThisWeek(sessions),
      streak: currentStreak(sessions)
    }),
    [sessions]
  );

  async function generateNextRep() {
    setLoading(true);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          generationType: "next-rep",
          timeAvailable: 20,
          energyLevel: "Low",
          sessionType: "Quick Rep",
          skillFocus: sessions[0]?.repeatNext ? sessions[0].skillFocus : "Gesture",
          preferredThemes: settings?.preferredThemes ?? [],
          previousSessions: sessions,
          currentGoal: settings?.currentGoal
        })
      });
      setPlan(await response.json());
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5 py-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-normal text-primary">Today&apos;s Forge</p>
            <h1 className="mt-2 text-4xl font-bold tracking-normal sm:text-6xl">ArtForge</h1>
            <p className="mt-3 max-w-xl text-lg text-muted-foreground">Your personal forge for becoming a better artist.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Button size="lg" onClick={generateNextRep} disabled={loading}>
              {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <Zap className="h-5 w-5" />}
              Give Me My Next Rep
            </Button>
            <Button size="lg" variant="accent" asChild>
              <Link href="/start">
                <Hammer className="h-5 w-5" />
                Start Forging
              </Link>
            </Button>
          </div>
        </div>
        <PlanCard plan={plan} />
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Timer} label="Today&apos;s minutes drawn" value={stats.today} />
        <StatCard icon={Hammer} label="Weekly minutes drawn" value={stats.week} />
        <StatCard icon={Flame} label="Current streak" value={`${stats.streak} day${stats.streak === 1 ? "" : "s"}`} />
      </section>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>Recent Sessions</CardTitle>
            <CardDescription>Proof of Work, not perfection.</CardDescription>
          </div>
          <Button variant="ghost" asChild>
            <Link href="/progress">
              Review <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          {sessions.slice(0, 3).map((session) => (
            <div key={session.id} className="rounded-md border bg-muted/35 p-4">
              <div className="text-sm text-muted-foreground">{new Date(session.date).toLocaleDateString()}</div>
              <div className="mt-2 font-semibold">{session.skillFocus} · {session.actualMinutes} min</div>
              <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{session.prompt}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: typeof Timer; label: string; value: string | number }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 p-5">
        <div className="rounded-md bg-primary/15 p-3 text-primary">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <div className="text-sm text-muted-foreground" dangerouslySetInnerHTML={{ __html: label }} />
          <div className="text-2xl font-bold">{value}</div>
        </div>
      </CardContent>
    </Card>
  );
}
