"use client";

import Link from "next/link";
import { Heart, Loader2, Save, Sparkles, Wand2 } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { themes } from "@/lib/constants";
import { generateFallback, planToIdea } from "@/lib/fallback-generator";
import { useArtForge } from "@/hooks/use-artforge";
import type { Idea } from "@/lib/types";

export function IdeaForge() {
  const { ideas, addIdea, updateIdeas, settings, sessions } = useArtForge();
  const [idea, setIdea] = useState<Idea>(() => planToIdea(generateFallback({ generationType: "idea", timeAvailable: 20, skillFocus: "Props", preferredThemes: themes })));
  const [loading, setLoading] = useState(false);

  function randomIdea() {
    setIdea(planToIdea(generateFallback({ generationType: "idea", timeAvailable: [10, 20, 45][Math.floor(Math.random() * 3)], skillFocus: ["Gesture", "Props", "Environments", "Hands"][Math.floor(Math.random() * 4)], preferredThemes: settings?.preferredThemes ?? themes })));
  }

  async function aiIdea() {
    setLoading(true);
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          generationType: "idea",
          timeAvailable: 20,
          energyLevel: "Medium",
          sessionType: "Quick Rep",
          skillFocus: "Gesture",
          preferredThemes: settings?.preferredThemes ?? themes,
          previousSessions: sessions,
          currentGoal: settings?.currentGoal
        })
      });
      setIdea(planToIdea(await response.json()));
    } finally {
      setLoading(false);
    }
  }

  function toggleFavorite(id: string) {
    updateIdeas(ideas.map((item) => item.id === id ? { ...item, favorite: !item.favorite } : item));
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-normal text-primary">Idea Forge</p>
        <h1 className="mt-2 text-3xl font-bold">Subject + action + place + mood.</h1>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
        <Card>
          <CardHeader>
            <div className="flex flex-wrap gap-2">
              <Badge>{idea.category}</Badge>
              <Badge>{idea.skillFocus}</Badge>
              <Badge>{idea.timeLimit} min</Badge>
            </div>
            <CardTitle>{idea.title}</CardTitle>
            <CardDescription>{idea.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-md border border-primary/40 bg-primary/10 p-4 text-sm">{idea.doneCondition}</div>
            <div className="flex flex-wrap gap-2">{idea.tags.map((tag) => <Badge key={tag}>{tag}</Badge>)}</div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Button onClick={randomIdea} variant="secondary"><Wand2 className="h-4 w-4" />Generate Random Idea</Button>
              <Button onClick={aiIdea} disabled={loading}>{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}Generate with AI</Button>
              <Button onClick={() => addIdea({ ...idea, id: crypto.randomUUID(), createdAt: new Date().toISOString() })} variant="outline"><Save className="h-4 w-4" />Save Idea</Button>
              <Button asChild variant="accent"><Link href="/start">Start Session From Idea</Link></Button>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Saved Ideas</CardTitle>
            <CardDescription>Small sparks for low-friction starts.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {ideas.slice(0, 8).map((item) => (
              <div key={item.id} className="rounded-md border bg-muted/35 p-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold">{item.title}</div>
                    <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
                  </div>
                  <Button size="icon" variant="ghost" onClick={() => toggleFavorite(item.id)} aria-label="Toggle favorite">
                    <Heart className={item.favorite ? "h-4 w-4 fill-primary text-primary" : "h-4 w-4"} />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
