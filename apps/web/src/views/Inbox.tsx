"use client"

import { MessageSquare, Search, Sparkles } from "lucide-react"
import { Input } from "@/components/ui/input"
import { ConnectPrompt } from "@/components/connect-prompt"

export function InboxPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="border-b border-border/70 pb-5">
        <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.2em] text-primary"><MessageSquare size={13}/> Audience workspace</div>
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div><h1 className="text-3xl font-semibold tracking-tight">Audience inbox</h1><p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Bring comments and conversations together, then respond with context and care.</p></div>
          <div className="flex items-center gap-2 rounded-xl border bg-card px-3 py-2 text-xs text-muted-foreground"><Search size={14}/><Input aria-label="Search conversations" placeholder="Search conversations" disabled className="h-6 w-40 border-0 bg-transparent p-0 text-xs shadow-none focus-visible:ring-0"/></div>
        </div>
      </header>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border bg-card p-4"><div className="flex items-center gap-2 text-xs text-muted-foreground"><MessageSquare size={14}/> Conversations</div><div className="mt-2 text-xl font-semibold">—</div><p className="mt-1 text-xs text-muted-foreground">Waiting for a connected channel</p></div>
        <div className="rounded-2xl border bg-card p-4"><div className="flex items-center gap-2 text-xs text-muted-foreground"><Search size={14}/> Unread messages</div><div className="mt-2 text-xl font-semibold">—</div><p className="mt-1 text-xs text-muted-foreground">Live counts will appear here</p></div>
        <div className="rounded-2xl border bg-card p-4"><div className="flex items-center gap-2 text-xs text-muted-foreground"><Sparkles size={14}/> AI reply assistance</div><div className="mt-2 text-xl font-semibold">Ready to configure</div><p className="mt-1 text-xs text-muted-foreground">Suggestions only; no automatic sending</p></div>
      </div>
      <ConnectPrompt/>
    </div>
  )
}
