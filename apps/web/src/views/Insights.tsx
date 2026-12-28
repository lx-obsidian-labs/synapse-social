"use client"

import { BarChart3, Eye, Heart, Users, Share2, TrendingUp, CalendarDays } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { ConnectPrompt } from "@/components/connect-prompt"

const metrics = [
  { label: "Reach", icon: Eye, detail: "Unique people who see your content" },
  { label: "Engagement", icon: Heart, detail: "Interactions across your posts" },
  { label: "Audience growth", icon: Users, detail: "Follower and subscriber changes" },
  { label: "Published posts", icon: Share2, detail: "Content performance over time" },
]

export function InsightsPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="border-b border-border/70 pb-5">
        <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.2em] text-primary"><BarChart3 size={13}/> Performance workspace</div>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div><h1 className="text-3xl font-semibold tracking-tight">Analytics</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Understand what reaches your audience, what earns attention and where to focus next.</p></div>
          <div className="inline-flex items-center gap-2 rounded-xl border bg-card px-3 py-2 text-xs text-muted-foreground"><CalendarDays size={14}/> Reporting period: last 30 days</div>
        </div>
      </header>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({label,icon:Icon,detail}) => <Card key={label}><CardContent className="p-4"><div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon size={17}/></div><div className="mt-4 text-sm font-semibold">{label}</div><div className="mt-1 text-xs leading-5 text-muted-foreground">{detail}</div><div className="mt-3 text-2xl font-semibold tracking-tight text-muted-foreground">—</div><div className="text-[10px] text-muted-foreground">Awaiting channel data</div></CardContent></Card>)}
      </div>
      <ConnectPrompt/>
      <div className="flex items-start gap-2 rounded-xl border border-primary/15 bg-primary/[.04] p-4 text-xs leading-5 text-muted-foreground"><TrendingUp size={15} className="mt-0.5 shrink-0 text-primary"/> Analytics will populate from authorised platform data. This view intentionally avoids fabricated reach, engagement, follower or growth figures.</div>
    </div>
  )
}
