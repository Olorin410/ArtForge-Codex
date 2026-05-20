"use client";

import { CheckCircle2, Loader2, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { energyLevels, sessionTypes, skillFocuses, timeOptions } from "@/lib/constants";
import { useArtForge } from "@/hooks/use-artforge";
import type { Difficulty, EnergyLevel, GeneratedPlan, SessionType } from "@/lib/types";

export function StartSession() {
  const { addSession, sessions, settings } = useArtForge();
  const [timeAvailable, setTimeAvailable] = useState(20);
  const [energyLevel, setEnergyLevel] = useState<EnergyLevel>("Medium");
  const [sessionType, setSessionType] = useState<SessionType>("Quick Rep");
  const [skillFocus, setSkillFocus] = useState("Hands");
  const [plan, setPlan] = useState<GeneratedPlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(20 * 60);
  const [running, setRunning] = useState(false);
  const [notes, setNotes] = useState("");
  const [actualMinutes, setActualMinutes] = useState(20);
  const [difficulty, setDifficulty] = useState<Difficulty>("Medium");
  const [wentWell, setWentWell] = useState("");
  const [wasHard, setWasHard] = useState("");
  const [repeatNext, setRepeatNext] = useState("");

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setSecondsLeft((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const timerLabel = useMemo(() => {
    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  }, [secondsLeft]);

  async function generatePlan() {
    setLoading(true);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          generationType: "session-plan",
          timeAvailable,
          energyLevel,
          sessionType,
          skillFocus,
          preferredThemes: settings?.preferredThemes ?? [],
          previousSessions: sessions,
          currentGoal: settings?.currentGoal
        })
      });
      const next = await response.json();
      setPlan({ ...next, sessionType });
      setSecondsLeft(timeAvailable * 60);
      setActualMinutes(timeAvailable);
      setRunning(false);
    } finally {
      setLoading(false);
    }
  }

  function completeSession() {
    if (!plan) return;
    addSession({
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      sessionType,
      plannedMinutes: plan.timeLimit,
      actualMinutes,
      energyLevel,
      skillFocus: plan.skillFocus,
      prompt: plan.prompt,
      difficulty,
      notes,
      wentWell,
      wasHard,
      repeatNext
    });
    setNotes("");
    setWentWell("");
    setWasHard("");
    setRepeatNext("");
    setPlan(null);
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-normal text-primary">Start Forging</p>
        <h1 className="mt-2 text-3xl font-bold">Choose the smallest useful rep.</h1>
      </div>

      <Card>
        <CardContent className="grid gap-5 p-5 lg:grid-cols-4">
          <OptionGroup label="Time" options={timeOptions} value={timeAvailable} onChange={setTimeAvailable} suffix=" min" />
          <OptionGroup label="Energy" options={energyLevels} value={energyLevel} onChange={setEnergyLevel} />
          <OptionGroup label="Session type" options={sessionTypes} value={sessionType} onChange={setSessionType} />
          <OptionGroup label="Skill focus" options={skillFocuses} value={skillFocus} onChange={setSkillFocus} />
        </CardContent>
      </Card>

      <Button size="lg" onClick={generatePlan} disabled={loading}>
        {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <CheckCircle2 className="h-5 w-5" />}
        Generate Session Plan
      </Button>

      {plan && (
        <div className="grid gap-5 lg:grid-cols-[1fr_22rem]">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap gap-2">
                <Badge>{sessionType}</Badge>
                <Badge>{plan.skillFocus}</Badge>
                <Badge>{plan.timeLimit} min</Badge>
              </div>
              <CardTitle>{plan.title}</CardTitle>
              <CardDescription>{plan.prompt}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-3">
                {plan.steps.map((step, index) => (
                  <div key={step} className="rounded-md border bg-muted/35 p-3 text-sm">
                    <span className="font-semibold text-foreground">{index + 1}. </span>{step}
                  </div>
                ))}
              </div>
              <div className="rounded-md border border-primary/40 bg-primary/10 p-4 text-sm">{plan.doneCondition}</div>
              {plan.referenceSuggestion && <p className="text-sm text-muted-foreground">Reference: {plan.referenceSuggestion}</p>}
              <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Notes while forging..." />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-5xl tabular-nums">{timerLabel}</CardTitle>
              <CardDescription>Complete the Rep when the done condition is met.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <Button variant="secondary" onClick={() => setRunning((value) => !value)}>{running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}</Button>
                <Button variant="outline" onClick={() => setSecondsLeft(plan.timeLimit * 60)}><RotateCcw className="h-4 w-4" /></Button>
                <Button variant="outline" onClick={() => setSecondsLeft(0)}>Done</Button>
              </div>
              <Input type="number" min={1} value={actualMinutes} onChange={(event) => setActualMinutes(Number(event.target.value))} aria-label="Actual minutes drawn" />
              <OptionGroup label="Difficulty" options={["Easy", "Medium", "Hard"]} value={difficulty} onChange={setDifficulty} />
              <Textarea value={wentWell} onChange={(event) => setWentWell(event.target.value)} placeholder="What went well?" />
              <Textarea value={wasHard} onChange={(event) => setWasHard(event.target.value)} placeholder="What was hard?" />
              <Textarea value={repeatNext} onChange={(event) => setRepeatNext(event.target.value)} placeholder="What should I repeat next time?" />
              <Button className="w-full" size="lg" onClick={completeSession}>Complete Session</Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

function OptionGroup<T extends string | number>({ label, options, value, onChange, suffix = "" }: { label: string; options: readonly T[]; value: T; onChange: (value: T) => void; suffix?: string }) {
  return (
    <div className="space-y-2">
      <div className="text-sm font-medium text-muted-foreground">{label}</div>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <Button key={String(option)} type="button" size="sm" variant={option === value ? "default" : "outline"} onClick={() => onChange(option)}>
            {String(option)}{suffix}
          </Button>
        ))}
      </div>
    </div>
  );
}
