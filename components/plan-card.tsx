"use client";

import { CheckCircle2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { GeneratedPlan } from "@/lib/types";

export function PlanCard({ plan }: { plan: GeneratedPlan }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <Badge>{plan.sessionType ?? "Next Rep"}</Badge>
          <Badge>{plan.timeLimit} min</Badge>
          <Badge>{plan.skillFocus}</Badge>
        </div>
        <CardTitle className="pt-2">{plan.title}</CardTitle>
        <CardDescription>{plan.prompt}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          {plan.steps.map((step, index) => (
            <div key={step} className="flex gap-2 text-sm text-muted-foreground">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-muted text-xs text-foreground">{index + 1}</span>
              <span>{step}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-2 rounded-md border bg-muted/50 p-3 text-sm">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <span>{plan.doneCondition}</span>
        </div>
      </CardContent>
    </Card>
  );
}
