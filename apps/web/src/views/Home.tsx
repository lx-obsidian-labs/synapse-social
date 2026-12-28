"use client"

import { ArrowRight, BarChart3, CalendarDays, CheckCircle2, CircleDot, MessageSquare, PenSquare, Sparkles, Target, Users, WandSparkles } from "lucide-react"
import { useAppStore } from "@/store"

const panel = "rounded-2xl border border-white/[0.08] bg-[#101827] shadow-[0_16px_50px_-30px_rgba(0,0,0,.85)]"

function ActionCard({ icon: Icon, eyebrow, title, description, action, onClick, tone }: {
  icon: React.ElementType
  eyebrow: string
  title: string
  description: string
  action: string
  onClick: () => void
  tone: string
}) {
  return (
    <button onClick={onClick} className={panel + " group flex h-full flex-col p-5 text-left transition hover:-translate-y-0.5 hover:border-blue-400/30"}>
      <span className={"mb-5 flex h-10 w-10 items-center justify-center rounded-xl " + tone}><Icon size={19} /></span>
      <span className="text-[10px] font-semibold uppercase tracking-[.18em] text-slate-500">{eyebrow}</span>
      <span className="mt-1 text-base font-semibold text-white">{title}</span>
      <span className="mt-2 flex-1 text-xs leading-5 text-slate-400">{description}</span>
      <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-blue-300">{action}<ArrowRight size={14} className="transition group-hover:translate-x-1" /></span>
    </button>
  )
}

export function HomePage() {
  const setCurrentPage = useAppStore((s) => s.setCurrentPage)
  const brand = useAppStore((s) => s.brand)
  const hasBrand = Boolean(brand.name.trim() && brand.niche.trim() && brand.audience.trim())

  return (
    <div className="-m-6 min-h-screen bg-[#080E18] px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1440px] space-y-7">
        <header className="relative overflow-hidden rounded-3xl border border-blue-400/15 bg-[radial-gradient(ellipse_at_top_right,rgba(37,99,235,.22),transparent_48%),linear-gradient(135deg,#111d31,#0b1220_65%)] p-6 md:p-9">
          <div className="relative z-10 max-w-3xl">
            <div className="mb-3 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.22em] text-blue-300"><span className="h-1.5 w-1.5 rounded-full bg-blue-400" /> Synapse Social · Creator workspace</div>
            <h1 className="text-3xl font-semibold tracking-tight text-white md:text-4xl">Make every post work harder.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">Plan your message, create platform-ready content, keep up with your audience and learn what is working—all from one focused workspace.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={() => setCurrentPage("create")} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-xs font-semibold text-white shadow-lg shadow-blue-950/40 transition hover:bg-blue-500"><PenSquare size={15} /> Create content</button>
              <button onClick={() => setCurrentPage("network")} className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[.04] px-4 py-3 text-xs font-semibold text-slate-200 transition hover:bg-white/[.08]"><Users size={15} /> Connect channels</button>
            </div>
          </div>
          <div className="pointer-events-none absolute -bottom-24 -right-12 hidden h-72 w-72 rounded-full border border-blue-300/10 md:block" />
          <div className="pointer-events-none absolute -bottom-16 -right-4 hidden h-52 w-52 rounded-full border border-blue-300/10 md:block" />
        </header>

        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <ActionCard icon={WandSparkles} eyebrow="Create" title="AI content studio" description="Turn a brief into a caption, campaign angle or platform-specific post. Review the result before using it." action="Open content studio" onClick={() => setCurrentPage("create")} tone="bg-blue-400/10 text-blue-300" />
          <ActionCard icon={CalendarDays} eyebrow="Plan" title="Publishing workflow" description="Prepare a consistent publishing routine and keep upcoming content organised. Channel publishing depends on verified integrations." action="View workflows" onClick={() => setCurrentPage("workflows")} tone="bg-violet-400/10 text-violet-300" />
          <ActionCard icon={MessageSquare} eyebrow="Engage" title="Audience inbox" description="Review the inbox workspace and prepare thoughtful replies. Live message access must be connected and verified." action="Open inbox" onClick={() => setCurrentPage("inbox")} tone="bg-cyan-400/10 text-cyan-300" />
          <ActionCard icon={BarChart3} eyebrow="Improve" title="Performance insights" description="Explore the analytics workspace and identify the metrics that should guide your next campaign." action="View insights" onClick={() => setCurrentPage("insights")} tone="bg-emerald-400/10 text-emerald-300" />
        </section>

        <section className="grid gap-4 lg:grid-cols-[1.15fr_.85fr]">
          <div className={panel + " p-5 md:p-6"}>
            <div className="flex items-start justify-between gap-3">
              <div><div className="text-[10px] font-semibold uppercase tracking-[.18em] text-slate-500">Brand foundation</div><h2 className="mt-1 text-lg font-semibold text-white">Give your content a consistent voice.</h2><p className="mt-2 max-w-xl text-xs leading-5 text-slate-400">Set your business identity, niche and target audience so content can be shaped around a clear brief.</p></div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-400/10 text-blue-300"><Target size={18}/></span>
            </div>
            <div className="mt-5 rounded-xl border border-white/[.07] bg-white/[.025] p-4">
              {hasBrand ? <><div className="flex items-center gap-2 text-xs font-semibold text-emerald-300"><CheckCircle2 size={14}/> Brand profile saved</div><div className="mt-3 grid gap-3 sm:grid-cols-3"><div><div className="text-[9px] uppercase tracking-wider text-slate-500">Brand</div><div className="mt-1 text-xs text-slate-200">{brand.name}</div></div><div><div className="text-[9px] uppercase tracking-wider text-slate-500">Niche</div><div className="mt-1 text-xs text-slate-200">{brand.niche}</div></div><div><div className="text-[9px] uppercase tracking-wider text-slate-500">Audience</div><div className="mt-1 text-xs text-slate-200">{brand.audience}</div></div></div></> : <><div className="flex items-center gap-2 text-xs font-semibold text-amber-300"><CircleDot size={14}/> Brand profile not completed</div><p className="mt-2 text-[11px] leading-5 text-slate-400">Add your brand details before generating campaign content. This helps keep tone and audience consistent.</p></>}
            </div>
            <button onClick={() => setCurrentPage("settings")} className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-blue-300 hover:text-blue-200">Configure brand profile <ArrowRight size={14}/></button>
          </div>

          <div className={panel + " p-5 md:p-6"}>
            <div className="text-[10px] font-semibold uppercase tracking-[.18em] text-slate-500">Launch readiness</div>
            <h2 className="mt-1 text-lg font-semibold text-white">Build trust before you publish.</h2>
            <p className="mt-2 text-xs leading-5 text-slate-400">Synapse is being shaped into a dependable social media workspace. These are the next product foundations—not claims that live integrations are already active.</p>
            <ul className="mt-4 space-y-3 text-xs text-slate-300">
              <li className="flex gap-2"><CheckCircle2 size={15} className="shrink-0 text-emerald-300"/> Clear brand and content workflow</li>
              <li className="flex gap-2"><CircleDot size={15} className="shrink-0 text-amber-300"/> Verified social account connections</li>
              <li className="flex gap-2"><CircleDot size={15} className="shrink-0 text-amber-300"/> Real publishing and scheduling confirmation</li>
              <li className="flex gap-2"><CircleDot size={15} className="shrink-0 text-amber-300"/> Measured usage, billing and subscription controls</li>
            </ul>
            <button onClick={() => setCurrentPage("settings")} className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-blue-300 hover:text-blue-200">Review workspace settings <ArrowRight size={14}/></button>
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[.07] pt-4 text-[9px] tracking-wide text-slate-600"><span>LX OBSIDIAN LABS · SYNAPSE SOCIAL</span><span>Connect and verify each platform before enabling live actions.</span></footer>
      </div>
    </div>
  )
}
