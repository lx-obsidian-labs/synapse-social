"use client"

import { BarChart3, Eye, Heart, Users, Share2, TrendingUp, CalendarDays, Download, ArrowUpRight, Activity, Link2, Sparkles } from "lucide-react"
import { useAppStore } from "@/store"

const metrics = [
  { label: "Reach", icon: Eye, note: "Unique people reached" },
  { label: "Engagement", icon: Heart, note: "Likes, comments and shares" },
  { label: "Audience", icon: Users, note: "Follower growth over time" },
  { label: "Published posts", icon: Share2, note: "Content sent to your channels" },
]

export function InsightsPage() {
  const setCurrentPage = useAppStore((s) => s.setCurrentPage)
  return (
    <div className="mx-auto max-w-[1320px] space-y-6 text-slate-100">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-white/[.07] pb-5">
        <div><div className="mb-2 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[.2em] text-blue-300"><Activity size={12}/> Performance intelligence</div><h1 className="text-2xl font-semibold tracking-tight text-white">Analytics</h1><p className="mt-1 text-xs text-slate-400">Understand what is working across your connected social channels.</p></div>
        <div className="flex items-center gap-2 rounded-xl border border-white/[.08] bg-white/[.025] px-3 py-2 text-[10px] text-slate-400"><CalendarDays size={13}/> Last 30 days <span className="text-slate-600">·</span> Awaiting data</div>
      </header>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map(({label,icon:Icon,note})=><div key={label} className="rounded-2xl border border-white/[.07] bg-[#10141E] p-4"><div className="flex items-center justify-between"><span className="text-[10px] font-medium text-slate-400">{label}</span><span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-400/[.08] text-blue-300"><Icon size={15}/></span></div><div className="mt-4 text-2xl font-semibold tracking-tight text-slate-500">—</div><div className="mt-1 text-[9px] text-slate-600">{note}</div><div className="mt-4 h-1 rounded-full bg-white/[.04]"><div className="h-1 w-1/4 rounded-full bg-white/[.08]"/></div></div>)}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.35fr_.65fr]">
        <section className="overflow-hidden rounded-2xl border border-white/[.07] bg-[#10141E]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[.06] px-5 py-4"><div><div className="text-[9px] font-semibold uppercase tracking-[.18em] text-slate-500">Performance trend</div><h2 className="mt-1 text-sm font-semibold text-white">Reach & engagement</h2></div><button disabled className="inline-flex items-center gap-2 rounded-lg border border-white/[.07] px-3 py-2 text-[9px] text-slate-600" title="Reports will be available when real platform data is connected"><Download size={12}/> Export report</button></div>
          <div className="flex min-h-[280px] flex-col items-center justify-center px-6 py-10 text-center">
            <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-blue-400/10 bg-blue-400/[.05] text-blue-300"><BarChart3 size={25}/><span className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-[#10141E] bg-amber-400"/></div>
            <h3 className="mt-4 text-sm font-semibold text-slate-200">Your performance story starts here</h3>
            <p className="mt-2 max-w-sm text-[10px] leading-5 text-slate-500">Connect an authorised social profile to begin collecting reach, engagement and audience data. No sample figures are shown as real results.</p>
            <button onClick={()=>setCurrentPage("network")} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2E6BFF] px-4 py-2.5 text-[10px] font-semibold text-white hover:bg-blue-500"><Link2 size={13}/> Connect a channel <ArrowUpRight size={12}/></button>
          </div>
        </section>
        <section className="rounded-2xl border border-white/[.07] bg-[#10141E] p-5">
          <div className="text-[9px] font-semibold uppercase tracking-[.18em] text-slate-500">Insights assistant</div><h2 className="mt-1 text-sm font-semibold text-white">Turn data into decisions</h2>
          <p className="mt-2 text-[10px] leading-5 text-slate-500">Once your channel data is available, Synapse can help surface patterns worth investigating.</p>
          <div className="mt-5 space-y-3">
            {["Top-performing content formats","Audience activity and timing","Campaign performance comparison","Content opportunities and gaps"].map((item,i)=><div key={item} className="flex items-center gap-3 rounded-xl border border-white/[.05] bg-white/[.015] p-3"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-400/[.08] text-violet-300"><Sparkles size={13}/></span><span className="text-[10px] text-slate-400">{item}</span><span className="ml-auto text-[8px] text-slate-600">Pending data</span></div>)}
          </div>
          <div className="mt-5 rounded-xl border border-white/[.06] p-3 text-[9px] leading-5 text-slate-600"><TrendingUp size={12} className="mr-1 inline text-blue-300"/> Insights will be generated from connected account data, not invented examples.</div>
        </section>
      </div>
    </div>
  )
}
