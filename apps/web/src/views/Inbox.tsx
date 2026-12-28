"use client"

import { MessageSquare, Search, Sparkles, Inbox, Link2, ShieldCheck, ArrowUpRight, MessagesSquare, CircleHelp } from "lucide-react"
import { useAppStore } from "@/store"

export function InboxPage() {
  const setCurrentPage = useAppStore((s) => s.setCurrentPage)
  return (
    <div className="mx-auto max-w-[1320px] space-y-6 text-slate-100">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-white/[.07] pb-5">
        <div><div className="mb-2 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[.2em] text-blue-300"><MessagesSquare size={12}/> Community workspace</div><h1 className="text-2xl font-semibold tracking-tight text-white">Audience inbox</h1><p className="mt-1 text-xs text-slate-400">Bring conversations together and respond with context, care and consistency.</p></div>
        <div className="flex items-center gap-2 rounded-xl border border-white/[.07] bg-white/[.025] px-3 py-2 text-[10px] text-slate-600"><Search size={13}/><span>Search becomes available after connection</span></div>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        {[{label:"Conversations",icon:MessageSquare},{label:"Unread",icon:Inbox},{label:"Awaiting reply",icon:CircleHelp}].map(({label,icon:Icon})=><div key={label} className="rounded-2xl border border-white/[.07] bg-[#10141E] p-4"><div className="flex items-center justify-between"><span className="text-[10px] text-slate-400">{label}</span><Icon size={15} className="text-slate-500"/></div><div className="mt-3 text-2xl font-semibold text-slate-600">—</div><div className="mt-1 text-[9px] text-slate-600">Waiting for live channel data</div></div>)}
      </div>

      <section className="overflow-hidden rounded-2xl border border-white/[.07] bg-[#10141E]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[.06] px-5 py-4"><div><div className="text-[9px] font-semibold uppercase tracking-[.18em] text-slate-500">Unified conversations</div><h2 className="mt-1 text-sm font-semibold text-white">All messages in one place</h2></div><span className="rounded-full border border-amber-400/15 bg-amber-400/[.05] px-2.5 py-1 text-[9px] text-amber-200">Not connected</span></div>
        <div className="grid min-h-[340px] md:grid-cols-[250px_1fr]">
          <aside className="border-b border-white/[.06] p-4 md:border-b-0 md:border-r"><div className="mb-3 text-[9px] font-semibold uppercase tracking-[.16em] text-slate-600">Filters</div>{["All conversations","Unread","Mentions","Comments","Direct messages"].map((item,i)=><div key={item} className={"mb-1 flex items-center gap-2 rounded-lg px-3 py-2.5 text-[10px] "+(i===0?"bg-blue-500/[.10] text-blue-200":"text-slate-500")}><span className="h-1.5 w-1.5 rounded-full bg-current opacity-60"/>{item}</div>)}<div className="mt-5 rounded-xl border border-white/[.06] p-3"><div className="flex items-center gap-2 text-[10px] font-medium text-slate-300"><ShieldCheck size={13} className="text-emerald-300"/> Safe by design</div><p className="mt-1 text-[9px] leading-5 text-slate-600">AI replies will remain suggestions until you choose to send them.</p></div></aside>
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center"><div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-blue-400/10 bg-blue-400/[.05] text-blue-300"><MessageSquare size={23}/></div><h3 className="mt-4 text-sm font-semibold text-slate-200">Your conversations will appear here</h3><p className="mt-2 max-w-sm text-[10px] leading-5 text-slate-500">Connect a supported social account to load real messages and comments. This workspace currently contains no live conversations.</p><button onClick={()=>setCurrentPage("network")} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2E6BFF] px-4 py-2.5 text-[10px] font-semibold text-white hover:bg-blue-500"><Link2 size={13}/> Connect social channels <ArrowUpRight size={12}/></button></div>
        </div>
      </section>
      <div className="flex items-start gap-2 rounded-xl border border-white/[.06] bg-white/[.02] p-3 text-[9px] leading-5 text-slate-500"><Sparkles size={12} className="mt-0.5 shrink-0 text-violet-300"/> AI assistance can draft reply suggestions. Automatic replies and message sending remain off until channel permissions and safeguards are verified.</div>
    </div>
  )
}
