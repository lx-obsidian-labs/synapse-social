"use client"

import { useEffect, useState } from "react"
import { ArrowUpRight, BarChart3, CalendarDays, CheckCircle2, CircleDashed, Clock3, FileText, MessageSquare, PenSquare, Plus, Sparkles, Target, Users, WandSparkles } from "lucide-react"
import { useAppStore } from "@/store"

type LocalDraft = { id: string; content: string; platform?: string; savedAt?: string; status?: string }

const panel = "rounded-2xl border border-white/[0.07] bg-[#10141E] shadow-[0_18px_60px_-38px_rgba(0,0,0,.9)]"
const quiet = "text-[11px] leading-5 text-slate-400"

function ActionTile({ icon: Icon, label, title, description, onClick, tint }: {
  icon: React.ElementType; label: string; title: string; description: string; onClick: () => void; tint: string
}) {
  return (
    <button onClick={onClick} className={panel + " group min-h-[168px] p-5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-blue-400/25 hover:bg-[#131A28]"}>
      <div className="flex items-start justify-between">
        <span className={"flex h-10 w-10 items-center justify-center rounded-xl " + tint}><Icon size={18}/></span>
        <ArrowUpRight size={16} className="text-slate-600 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-300"/>
      </div>
      <div className="mt-5 text-[9px] font-semibold uppercase tracking-[.2em] text-slate-500">{label}</div>
      <div className="mt-1 text-sm font-semibold text-slate-100">{title}</div>
      <p className="mt-2 text-[11px] leading-5 text-slate-400">{description}</p>
    </button>
  )
}

export function HomePage() {
  const setCurrentPage = useAppStore((s) => s.setCurrentPage)
  const brand = useAppStore((s) => s.brand)
  const [drafts, setDrafts] = useState<LocalDraft[]>([])
  const hasBrand = Boolean(brand.name.trim() && brand.niche.trim() && brand.audience.trim())

  useEffect(() => {
    try {
      const stored = JSON.parse(window.localStorage.getItem("synapse-social-drafts") || "[]")
      if (Array.isArray(stored)) setDrafts(stored.filter((item): item is LocalDraft => Boolean(item && typeof item.id === "string" && typeof item.content === "string")).slice(0, 5))
    } catch { setDrafts([]) }
  }, [])

  return (
    <div className="-m-6 min-h-screen bg-[#090C12] px-4 py-5 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[.07] pb-5">
          <div>
            <div className="flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[.22em] text-blue-300"><span className="h-1.5 w-1.5 rounded-full bg-blue-400"/> LX OBSIDIAN LABS <span className="text-slate-700">/</span> SOCIAL WORKSPACE</div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-[28px]">Your social command center</h1>
            <p className="mt-1 text-xs text-slate-400">Plan with intention. Create with consistency. Learn from what performs.</p>
          </div>
          <button onClick={() => setCurrentPage("create")} className="inline-flex items-center gap-2 rounded-xl bg-[#2E6BFF] px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-950/30 transition hover:bg-blue-500"><Plus size={15}/> Create a post</button>
        </header>

        <section className="relative overflow-hidden rounded-[24px] border border-blue-400/15 bg-[linear-gradient(112deg,#111C31_0%,#101725_52%,#10131D_100%)] p-6 sm:p-8">
          <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full border border-blue-300/[.08]"/>
          <div className="pointer-events-none absolute -right-8 -top-16 h-56 w-56 rounded-full border border-blue-300/[.08]"/>
          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-300/15 bg-blue-300/[.07] px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[.16em] text-blue-200"><WandSparkles size={12}/> A clearer way to run your social presence</div>
            <h2 className="mt-4 text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl">Turn good ideas into<br className="hidden sm:block"/> consistent content.</h2>
            <p className="mt-3 max-w-xl text-xs leading-6 text-slate-300">Build platform-aware drafts, keep your brand voice close, and bring your social workflow into one calm, focused workspace.</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button onClick={() => setCurrentPage("create")} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:bg-blue-50"><Sparkles size={14}/> Open Content Studio</button>
              <button onClick={() => setCurrentPage("workflows")} className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[.04] px-4 py-2.5 text-xs font-medium text-white transition hover:bg-white/[.09]"><CalendarDays size={14}/> Campaign workflows</button>
            </div>
          </div>
          <div className="relative z-10 mt-7 grid grid-cols-2 gap-2 border-t border-white/[.08] pt-4 sm:absolute sm:bottom-7 sm:right-8 sm:mt-0 sm:w-[250px] sm:grid-cols-1 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
            <div><div className="text-[9px] uppercase tracking-[.16em] text-slate-500">Brand foundation</div><div className="mt-1 flex items-center gap-2 text-xs font-medium text-slate-200">{hasBrand ? (<CheckCircle2 size={13} className="text-emerald-300" />) : (<CircleDashed size={13} className="text-amber-300" />)}{hasBrand ? brand.name : "Set up your brand profile"}</div></div>
            <div><div className="text-[9px] uppercase tracking-[.16em] text-slate-500">Saved drafts</div><div className="mt-1 flex items-center gap-2 text-xs font-medium text-slate-200"><FileText size={13} className="text-blue-300"/>{drafts.length} on this device</div></div>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <ActionTile icon={PenSquare} label="Create" title="Content Studio" description="Generate thoughtful, platform-aware copy and save drafts for later." onClick={() => setCurrentPage("create")} tint="bg-blue-400/10 text-blue-300"/>
          <ActionTile icon={CalendarDays} label="Plan" title="Campaign workflows" description="Structure repeatable campaign tasks and keep your next steps visible." onClick={() => setCurrentPage("workflows")} tint="bg-violet-400/10 text-violet-300"/>
          <ActionTile icon={MessageSquare} label="Engage" title="Audience inbox" description="Prepare your workspace for comments and conversations across channels." onClick={() => setCurrentPage("inbox")} tint="bg-cyan-400/10 text-cyan-300"/>
          <ActionTile icon={BarChart3} label="Measure" title="Analytics" description="See the metrics that matter once your authorised channels are connected." onClick={() => setCurrentPage("insights")} tint="bg-emerald-400/10 text-emerald-300"/>
        </section>

        <section className="grid gap-4 xl:grid-cols-[1.35fr_.65fr]">
          <div className={panel + " overflow-hidden"}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[.06] px-5 py-4">
              <div><div className="text-[9px] font-semibold uppercase tracking-[.2em] text-slate-500">Content library</div><h3 className="mt-1 text-sm font-semibold text-white">Recently saved drafts</h3></div>
              <button onClick={() => setCurrentPage("create")} className="text-[10px] font-semibold text-blue-300 hover:text-blue-200">Create another <ArrowUpRight size={12} className="ml-1 inline"/></button>
            </div>
            {drafts.length ? <div className="divide-y divide-white/[.05]">{drafts.slice(0,4).map((draft) => <div key={draft.id} className="flex items-start gap-3 px-5 py-4"><div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-400/10 text-blue-300"><FileText size={15}/></div><div className="min-w-0 flex-1"><p className="line-clamp-2 text-xs leading-5 text-slate-200">{draft.content}</p><div className="mt-2 flex flex-wrap items-center gap-2 text-[9px] text-slate-500"><span>{draft.platform || "Unspecified platform"}</span>{draft.savedAt && <><span>·</span><span>{new Date(draft.savedAt).toLocaleDateString()}</span></>}<span>· Saved locally</span></div></div><span className="rounded-full border border-white/10 px-2 py-1 text-[9px] text-slate-400">Draft</span></div>)}</div> : <div className="flex flex-col items-center px-5 py-10 text-center"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[.04] text-slate-500"><FileText size={19}/></div><p className="mt-3 text-xs font-medium text-slate-200">Your content library is ready</p><p className="mt-1 max-w-sm text-[10px] leading-5 text-slate-500">Create and save your first draft. Saved drafts currently stay in this browser on this device.</p><button onClick={() => setCurrentPage("create")} className="mt-4 rounded-lg border border-white/10 px-3 py-2 text-[10px] font-semibold text-blue-300 hover:bg-white/[.04]">Start a draft</button></div>}
          </div>

          <div className={panel + " p-5"}>
            <div className="text-[9px] font-semibold uppercase tracking-[.2em] text-slate-500">Workspace health</div>
            <h3 className="mt-1 text-sm font-semibold text-white">Connect the essentials</h3>
            <p className={"mt-2 " + quiet}>A few foundations are needed before Synapse can manage live social activity.</p>
            <div className="mt-5 space-y-4">
              <div className="flex items-start gap-3"><span className="mt-0.5 text-emerald-300"><CheckCircle2 size={15}/></span><div><div className="text-xs font-medium text-slate-200">Content creation</div><div className="mt-0.5 text-[10px] text-slate-500">AI draft workflow available</div></div></div>
              <div className="flex items-start gap-3"><span className="mt-0.5 text-amber-300"><CircleDashed size={15}/></span><div><div className="text-xs font-medium text-slate-200">Social channels</div><div className="mt-0.5 text-[10px] text-slate-500">Authorised account connections required</div></div></div>
              <div className="flex items-start gap-3"><span className="mt-0.5 text-amber-300"><CircleDashed size={15}/></span><div><div className="text-xs font-medium text-slate-200">Publishing & scheduling</div><div className="mt-0.5 text-[10px] text-slate-500">Enable after platform delivery tests</div></div></div>
              <div className="flex items-start gap-3"><span className="mt-0.5 text-amber-300"><CircleDashed size={15}/></span><div><div className="text-xs font-medium text-slate-200">Subscription controls</div><div className="mt-0.5 text-[10px] text-slate-500">Plans, entitlements and usage limits pending</div></div></div>
            </div>
            <button onClick={() => setCurrentPage("network")} className="mt-5 inline-flex items-center gap-2 text-[10px] font-semibold text-blue-300 hover:text-blue-200">Review channels <ArrowUpRight size={13}/></button>
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[.06] pt-4 text-[9px] tracking-wide text-slate-600"><span>LX OBSIDIAN LABS · SYNAPSE SOCIAL</span><span><Clock3 size={11} className="mr-1 inline"/> Drafts are local until cloud sync is implemented.</span></footer>
      </div>
    </div>
  )
}
