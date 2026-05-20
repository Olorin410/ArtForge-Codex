"use client";

import { Download, Upload } from "lucide-react";
import { ChangeEvent, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { themes } from "@/lib/constants";
import { exportArtForgeData, importArtForgeData } from "@/lib/storage";
import { useArtForge } from "@/hooks/use-artforge";
import type { Settings } from "@/lib/types";

const providers: Settings["aiProvider"][] = ["auto", "openai", "anthropic", "gemini", "local"];

export function SettingsPage() {
  const { settings, updateSettings, refresh } = useArtForge();
  const [draft, setDraft] = useState<Settings | null>(settings);

  useEffect(() => setDraft(settings), [settings]);

  if (!draft) return null;

  function save(next: Settings) {
    setDraft(next);
    updateSettings(next);
  }

  function toggleTheme(theme: string) {
    setDraft((current) => {
      if (!current) return current;
      const hasTheme = current.preferredThemes.includes(theme);
      const next = { ...current, preferredThemes: hasTheme ? current.preferredThemes.filter((item) => item !== theme) : [...current.preferredThemes, theme] };
      updateSettings(next);
      return next;
    });
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(exportArtForgeData(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `artforge-export-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function importData(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    importArtForgeData(JSON.parse(await file.text()));
    refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-normal text-primary">Settings</p>
        <h1 className="mt-2 text-3xl font-bold">Tune the forge.</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>AI generation</CardTitle>
          <CardDescription>Keys are read only from server environment variables. They are never stored in localStorage.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {providers.map((provider) => (
            <Button key={provider} variant={draft.aiProvider === provider ? "default" : "outline"} onClick={() => save({ ...draft, aiProvider: provider })}>
              {provider === "anthropic" ? "Claude" : provider === "local" ? "Local Only" : provider[0].toUpperCase() + provider.slice(1)}
            </Button>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Goals</CardTitle>
          <CardDescription>Small targets, visible proof.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-2 text-sm text-muted-foreground">Daily minute goal<Input type="number" value={draft.dailyMinuteGoal} onChange={(event) => save({ ...draft, dailyMinuteGoal: Number(event.target.value) })} /></label>
          <label className="space-y-2 text-sm text-muted-foreground">Weekly minute goal<Input type="number" value={draft.weeklyMinuteGoal} onChange={(event) => save({ ...draft, weeklyMinuteGoal: Number(event.target.value) })} /></label>
          <label className="space-y-2 text-sm text-muted-foreground sm:col-span-2">Current goal<Textarea value={draft.currentGoal} onChange={(event) => save({ ...draft, currentGoal: event.target.value })} /></label>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Preferred themes</CardTitle>
          <CardDescription>Used by AI and local generators when relevant.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {themes.map((theme) => (
            <Button key={theme} variant={draft.preferredThemes.includes(theme) ? "secondary" : "outline"} onClick={() => toggleTheme(theme)}>
              {theme}
            </Button>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Data</CardTitle>
          <CardDescription>Export or import local ArtForge data as JSON.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button onClick={exportData}><Download className="h-4 w-4" />Export data as JSON</Button>
          <Button variant="outline" asChild>
            <label>
              <Upload className="h-4 w-4" />Import data from JSON
              <input type="file" accept="application/json" className="hidden" onChange={importData} />
            </label>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
