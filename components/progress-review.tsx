"use client";

import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useArtForge } from "@/hooks/use-artforge";
import { currentStreak, dailyMinutes, distribution, minutesThisWeek } from "@/lib/stats";

const colors = ["#ed6f39", "#2f9e75", "#3b82a0", "#d6a14a", "#b2687e", "#8aa36b"];

export function ProgressReview() {
  const { sessions } = useArtForge();
  const totalMinutes = sessions.reduce((sum, session) => sum + session.actualMinutes, 0);
  const skillData = distribution(sessions, "skillFocus");
  const typeData = distribution(sessions, "sessionType");

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold uppercase tracking-normal text-primary">Progress / Review</p>
        <h1 className="mt-2 text-3xl font-bold">Proof of Work</h1>
      </div>
      <section className="grid gap-4 sm:grid-cols-4">
        <Metric label="Total minutes" value={totalMinutes} />
        <Metric label="Total sessions" value={sessions.length} />
        <Metric label="Current streak" value={currentStreak(sessions)} />
        <Metric label="Minutes this week" value={minutesThisWeek(sessions)} />
      </section>
      <section className="grid gap-5 xl:grid-cols-3">
        <ChartCard title="Daily minutes" className="xl:col-span-2">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={dailyMinutes(sessions)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2f3642" />
              <XAxis dataKey="date" stroke="#a5adba" fontSize={12} />
              <YAxis stroke="#a5adba" fontSize={12} />
              <Tooltip contentStyle={{ background: "#111820", border: "1px solid #303846" }} />
              <Line type="monotone" dataKey="minutes" stroke="#ed6f39" strokeWidth={3} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Skill focus distribution">
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={skillData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={86} paddingAngle={3}>
                {skillData.map((entry, index) => <Cell key={entry.name} fill={colors[index % colors.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "#111820", border: "1px solid #303846" }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
        <ChartCard title="Sessions by type" className="xl:col-span-3">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={typeData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2f3642" />
              <XAxis dataKey="name" stroke="#a5adba" fontSize={12} />
              <YAxis stroke="#a5adba" fontSize={12} />
              <Tooltip contentStyle={{ background: "#111820", border: "1px solid #303846" }} />
              <Bar dataKey="value" fill="#2f9e75" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </section>
      <Card>
        <CardHeader>
          <CardTitle>Recent session cards</CardTitle>
          <CardDescription>Review what happened, then choose what to repeat.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          {sessions.map((session) => (
            <div key={session.id} className="rounded-md border bg-muted/30 p-4">
              <div className="flex flex-wrap gap-2"><Badge>{new Date(session.date).toLocaleDateString()}</Badge><Badge>{session.actualMinutes} min</Badge><Badge>{session.sessionType}</Badge><Badge>{session.skillFocus}</Badge></div>
              <p className="mt-3 font-medium">{session.prompt}</p>
              <div className="mt-3 grid gap-2 text-sm text-muted-foreground">
                <p>Difficulty: {session.difficulty}</p>
                <p>Notes: {session.notes || "No notes yet."}</p>
                <p>Went well: {session.wentWell || "Finished the rep."}</p>
                <p>Hard: {session.wasHard || "Nothing recorded."}</p>
                <p>Repeat next time: {session.repeatNext || "Another short deliberate rep."}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <Card><CardContent className="p-5"><div className="text-sm text-muted-foreground">{label}</div><div className="mt-2 text-3xl font-bold">{value}</div></CardContent></Card>
  );
}

function ChartCard({ title, className, children }: { title: string; className?: string; children: React.ReactNode }) {
  return <Card className={className}><CardHeader><CardTitle>{title}</CardTitle></CardHeader><CardContent>{children}</CardContent></Card>;
}
