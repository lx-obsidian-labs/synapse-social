"use client"

import { ArrowRight, Link2, ShieldCheck, Sparkles } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"

export function ConnectPrompt() {
  return (
    <Card className="overflow-hidden border-border/80 shadow-sm">
      <CardContent className="relative flex flex-col items-center px-6 py-14 text-center sm:px-10">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-primary/[.08] to-transparent"/>
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/20 bg-primary/[.08] text-primary shadow-sm"><Link2 size={27}/></div>
        <div className="relative mt-5 inline-flex items-center gap-1.5 rounded-full border border-amber-500/20 bg-amber-500/[.06] px-3 py-1 text-[10px] font-semibold uppercase tracking-[.15em] text-amber-600"><span className="h-1.5 w-1.5 rounded-full bg-amber-500"/> Connection required</div>
        <h2 className="relative mt-4 text-xl font-semibold tracking-tight">Your channels, all in one place.</h2>
        <p className="relative mt-2 max-w-lg text-sm leading-6 text-muted-foreground">Connect an authorised social account to bring real conversations and performance data into Synapse. No sample activity is presented as live account data.</p>
        <div className="relative mt-8 grid w-full max-w-2xl gap-3 text-left sm:grid-cols-2">
          <div className="rounded-xl border bg-background/70 p-4"><div className="flex items-center gap-2 text-sm font-medium"><ShieldCheck size={16} className="text-primary"/> Authorised access</div><p className="mt-2 text-xs leading-5 text-muted-foreground">Account connections will use platform permissions and clearly show what access has been granted.</p></div>
          <div className="rounded-xl border bg-background/70 p-4"><div className="flex items-center gap-2 text-sm font-medium"><Sparkles size={16} className="text-primary"/> Useful AI assistance</div><p className="mt-2 text-xs leading-5 text-muted-foreground">Once a channel is connected, AI can help prepare replies and interpret available performance data.</p></div>
        </div>
        <div className="relative mt-7 inline-flex items-center gap-2 text-xs font-medium text-muted-foreground"><ArrowRight size={14}/> Channel authorisation is not available yet in this build.</div>
      </CardContent>
    </Card>
  )
}
