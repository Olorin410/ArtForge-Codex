"use client";

import Link from "next/link";
import { BarChart3, Home, Lightbulb, Settings, Timer } from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { id: "today", label: "Today", href: "/", icon: Home },
  { id: "session", label: "Start", href: "/start", icon: Timer },
  { id: "ideas", label: "Ideas", href: "/ideas", icon: Lightbulb },
  { id: "progress", label: "Review", href: "/progress", icon: BarChart3 },
  { id: "settings", label: "Settings", href: "/settings", icon: Settings }
];

export function AppShell({ activePage, children }: { activePage: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 border-r bg-background/70 p-4 backdrop-blur lg:block">
        <Link href="/" className="mb-8 block">
          <div className="text-2xl font-bold tracking-normal">ArtForge</div>
          <div className="mt-1 text-sm text-muted-foreground">Momentum, not perfection</div>
        </Link>
        <nav className="space-y-2">
          {nav.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-md px-3 py-3 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
                  activePage === item.id && "bg-muted text-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>
      <main className="pb-24 lg:ml-64 lg:pb-0">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">{children}</div>
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-background/92 backdrop-blur lg:hidden">
        {nav.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.id}
              href={item.href}
              className={cn("flex flex-col items-center gap-1 px-2 py-3 text-xs text-muted-foreground", activePage === item.id && "text-primary")}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
