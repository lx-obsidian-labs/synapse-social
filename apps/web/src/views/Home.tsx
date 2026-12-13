"use client"

import { useMemo, useState } from "react"
import {
  Activity, ArrowRight, Bell, Bot, CheckCircle2, ChevronDown, CircleDollarSign,
  Clock3, Command, MessageSquare, Search, ShieldCheck, Sparkles,
  TrendingUp, Workflow, Zap
} from "lucide-react"
import { useAppStore, mockComments, mockPosts, mockInsights } from "@/store"

const panel = "rounded-2xl border border-white/[0.08] bg-[#0D1728]/90 shadow-[0_12px_40px_-22px_rgba(0,0,0,.8)]"
const muted = "text-slate-400"
const demoAgents = [
  { name: "Research Agent", detail: "Knowledge retrieval · v1.4.2", status: "Healthy", color: "text-emerald-300", icon: Search, load: "72%" },
  { name: "Content Agent", detail: "Social publishing · v1.2.0", status: "Healthy", color: "text-emerald-300", icon: Sparkles, load: "48%" },
  { name: "Browser Agent", detail: "Web automation · v0.9.8", status: "Standby", color: "text-sky-300", icon: Workflow, load: "18%" },
]
const routeNodes = [
  { name: "Intake", x: 10, top: "18%" },
  { name: "Classify", x: 34, top: "18%" },
  { name: "Execute", x: 58, top: "18%" },
  { name: "Review", x: 82, top: "18%" },
]
const activityBars = [18, 24, 20, 31, 28, 43, 36, 51, 42, 57, 49, 64, 52, 72, 60, 78, 68, 86, 73, 92, 78, 88, 70, 96]

function Metric({ title, value, detail, icon: Icon, accent }: { title: string; value: string; detail: string; icon: React.ElementType; accent: string }) {
  return (
    <div className={panel + " p-4 md:p-5"}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-400">{title}</span>
        <span className={"flex h-9 w-9 items-center justify-center rounded-xl " + accent}><Icon size={17} /></span>
      </div>
      <div className="mt-3 text-2xl font-semibold tracking-tight text-white">{value}</div>
      <div className="mt-1 text-[11px] text-slate-500">{detail}</div>
    </div>
  )
}

export function HomePage() {
  const setCurrentPage = useAppStore((s) => s.setCurrentPage)
  const [period, setPeriod] = useState("Last 7 days")
  const [query, setQuery] = useState("")
  const pending = useMemo(() => mockComments.filter((comment) => !comment.resolved), [])
  const scheduled = useMemo(() => mockPosts.filter((post) => post.status === "scheduled" || post.status === "draft"), [])
  const approvals = pending.slice(0, 3)
  const searchTerm = query.trim().toLowerCase()
  const filteredApprovals = approvals.filter((item) => (item.author + " " + item.content).toLowerCase().includes(searchTerm))
  const visibleAgents = demoAgents.filter((agent) => (agent.name + " " + agent.detail).toLowerCase().includes(searchTerm))

  return (
    <div className="-m-6 min-h-screen bg-[#080E1A] px-4 py-5 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1600px] space-y-6">
        <header className="flex flex-col gap-5 border-b border-white/[0.07] pb-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="min-w-0">
            <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.2em] text-blue-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,.8)]" />
              Synapse AI <span className="text-slate-600">/</span> Workspace overview
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-white md:text-[30px]">AI Workflow Command Center</h1>
            <p className={"mt-1 text-sm " + muted}>Monitor agents, workflows, approvals and network operations from one place.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="flex min-w-0 items-center gap-2 rounded-xl border border-white/10 bg-[#0D1728] px-3 py-2.5 sm:w-[290px]">
              <Search size={15} className="shrink-0 text-slate-500" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search workflows, agents..." className="w-full bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-600" />
              <kbd className="hidden rounded border border-white/10 px-1.5 py-0.5 text-[10px] text-slate-500 sm:block">⌘ K</kbd>
            </label>
            <button onClick={() => setCurrentPage("ai")} className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-950/40 transition hover:brightness-110">
              <Command size={14} /> Open AI Console <ArrowRight size={14} />
            </button>
            <button aria-label="Notifications" className="relative hidden h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#0D1728] text-slate-300 sm:flex">
              <Bell size={16} /><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-cyan-300" />
            </button>
          </div>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-400"><Activity size={14} className="text-emerald-300" /> Workspace snapshot <span className="text-slate-600">·</span> Demo data until live integrations are connected</div>
          <button onClick={() => setCurrentPage("settings")} className="inline-flex items-center gap-1 text-xs text-blue-300 hover:text-blue-200">Configure workspace <ArrowRight size={13} /></button>
        </div>

        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric title="Social reach" value={(mockInsights.reach / 1000).toFixed(1) + "K"} detail="Sample connected-channel metric" icon={TrendingUp} accent="bg-blue-400/10 text-blue-300" />
          <Metric title="Engagement" value={(mockInsights.engagement / 1000).toFixed(1) + "K"} detail="Sample interaction volume" icon={Zap} accent="bg-violet-400/10 text-violet-300" />
          <Metric title="Pending approvals" value={String(pending.length).padStart(2, "0")} detail="Items awaiting human review" icon={ShieldCheck} accent="bg-amber-400/10 text-amber-300" />
          <Metric title="Active agents" value="02" detail="Illustrative agent roster" icon={Bot} accent="bg-cyan-400/10 text-cyan-300" />
        </section>

        <section className="grid gap-4 2xl:grid-cols-[1.65fr_1fr]">
          <div className={panel + " p-4 md:p-5"}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><div className="text-[10px] font-semibold uppercase tracking-[.17em] text-slate-500">Orchestration</div><h2 className="mt-1 text-base font-semibold text-white">Workflow routing map</h2><p className="mt-1 text-xs text-slate-500">Illustrative execution paths · live orchestration telemetry not connected</p></div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/15 bg-emerald-400/[.07] px-2.5 py-1 text-[10px] text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-300" /> Preview</span>
            </div>
            <div className="relative mt-7 h-[230px] overflow-hidden rounded-xl border border-white/[.05] bg-[#091222] px-3">
              <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(rgba(105,145,210,.5) 0.7px, transparent 0.7px)", backgroundSize: "13px 13px" }} />
              <svg viewBox="0 0 800 220" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
                <defs>
                  <linearGradient id="flowA" x1="0" x2="1"><stop offset="0%" stopColor="#3987ff" stopOpacity=".25"/><stop offset="55%" stopColor="#8b5cf6" stopOpacity=".9"/><stop offset="100%" stopColor="#3b82f6" stopOpacity=".35"/></linearGradient>
                  <linearGradient id="flowB" x1="0" x2="1"><stop offset="0%" stopColor="#22d3ee" stopOpacity=".12"/><stop offset="100%" stopColor="#22d3ee" stopOpacity=".7"/></linearGradient>
                </defs>
                <path d="M35 74 C150 74 160 50 270 74 S390 98 500 74 S650 45 765 74" stroke="url(#flowA)" strokeWidth="20" fill="none" opacity=".5"/>
                <path d="M35 74 C150 74 160 50 270 74 S390 98 500 74 S650 45 765 74" stroke="#9b7bff" strokeWidth="2" fill="none"/>
                <path d="M35 132 C150 132 160 154 270 132 S390 110 500 132 S650 160 765 132" stroke="url(#flowB)" strokeWidth="17" fill="none" opacity=".55"/>
                <path d="M35 132 C150 132 160 154 270 132 S390 110 500 132 S650 160 765 132" stroke="#22d3ee" strokeWidth="2" fill="none"/>
                {[45,270,500,755].map((x) => <g key={x}><circle cx={x} cy="74" r="8" fill="#8b5cf6" opacity=".95"/><circle cx={x} cy="132" r="6" fill="#22d3ee" opacity=".95"/><circle cx={x} cy="74" r="16" fill="none" stroke="#8b5cf6" strokeOpacity=".25"/></g>)}
              </svg>
              <div className="absolute inset-x-4 top-4 flex justify-between">
                {routeNodes.map((node, index) => <div key={node.name} className="z-10 flex w-[22%] flex-col items-center gap-2"><span className="rounded-lg border border-white/10 bg-[#111d31] px-2.5 py-2 text-[10px] font-medium text-slate-200 shadow-lg sm:text-xs">{node.name}</span><span className="text-[9px] text-slate-500">{["Trigger","Intent","Tool call","Human gate"][index]}</span></div>)}
              </div>
              <div className="absolute bottom-4 left-4 flex flex-wrap gap-4 text-[10px] text-slate-400"><span className="flex items-center gap-1.5"><i className="h-1.5 w-4 rounded-full bg-violet-400"/> Primary path</span><span className="flex items-center gap-1.5"><i className="h-1.5 w-4 rounded-full bg-cyan-400"/> Review path</span></div>
              <div className="absolute bottom-4 right-4 rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-2 py-1 text-[10px] text-emerald-300">Human approval gate</div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {[["Workflow templates","Explore reusable flows"],["Agent orchestration","Coordinate task execution"],["Network routing","Manage outbound routes"]].map(([title, desc], index) => <button key={title} onClick={() => setCurrentPage(index === 2 ? "network" : "workflows")} className="rounded-xl border border-white/[.07] bg-white/[.025] p-3 text-left transition hover:border-blue-400/30 hover:bg-blue-400/[.05]"><div className="text-[11px] font-medium text-slate-200">{title}</div><div className="mt-1 hidden text-[10px] text-slate-500 sm:block">{desc}</div></button>)}
            </div>
          </div>

          <div className={panel + " p-4 md:p-5"}>
            <div className="flex items-center justify-between"><div><div className="text-[10px] font-semibold uppercase tracking-[.17em] text-slate-500">Human in the loop</div><h2 className="mt-1 text-base font-semibold text-white">Approval queue <span className="ml-1 text-xs text-slate-500">{approvals.length}</span></h2></div><button onClick={() => setCurrentPage("inbox")} className="text-[11px] text-blue-300 hover:text-blue-200">View all <ArrowRight className="ml-1 inline" size={12}/></button></div>
            <div className="mt-4 space-y-2">
              {filteredApprovals.map((item, index) => <div key={item.id} className="flex items-center gap-3 rounded-xl border border-white/[.06] bg-white/[.025] p-3"><div className={"flex h-9 w-9 shrink-0 items-center justify-center rounded-xl " + (index === 0 ? "bg-violet-400/10 text-violet-300" : "bg-blue-400/10 text-blue-300")}><MessageSquare size={16}/></div><div className="min-w-0 flex-1"><div className="truncate text-xs font-medium text-slate-200">{item.author}</div><div className="mt-1 truncate text-[10px] text-slate-500">{item.content}</div></div><span className="shrink-0 rounded-full bg-amber-400/10 px-2 py-1 text-[9px] text-amber-300">Review</span></div>)}
              {filteredApprovals.length === 0 && <div className="rounded-xl border border-dashed border-white/10 p-5 text-center text-xs text-slate-500">{searchTerm ? "No approval matches your search." : "No pending approvals."}</div>}
            </div>
            <div className="mt-4 rounded-xl border border-blue-400/10 bg-blue-400/[.05] p-3"><div className="flex items-center gap-2 text-xs font-medium text-blue-200"><ShieldCheck size={14}/> Human approval required</div><p className="mt-1 text-[10px] leading-5 text-slate-500">Sensitive actions should pause for review before an agent executes them.</p></div>
            <div className="mt-4 flex items-center justify-between border-t border-white/[.06] pt-4"><span className="text-[10px] text-slate-500">Pending social replies</span><span className="text-sm font-semibold text-white">{pending.length}</span></div>
          </div>
        </section>

        <section className="grid gap-4 xl:grid-cols-[1.15fr_1fr_1fr]">
          <div className={panel + " p-4 md:p-5"}>
            <div className="flex items-center justify-between"><div><div className="text-[10px] font-semibold uppercase tracking-[.17em] text-slate-500">Runtime</div><h2 className="mt-1 text-base font-semibold">Agent health</h2></div><button onClick={() => setCurrentPage("ai")} className="text-[11px] text-blue-300">Manage <ArrowRight className="ml-1 inline" size={12}/></button></div>
            <div className="mt-4 space-y-4">{visibleAgents.map((agent) => <div key={agent.name} className="flex items-center gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[.07] bg-white/[.035] text-blue-300"><agent.icon size={16}/></span><div className="min-w-0 flex-1"><div className="flex items-center justify-between gap-2"><span className="truncate text-xs font-medium">{agent.name}</span><span className={"text-[10px] " + agent.color}>{agent.status}</span></div><div className="mt-1 text-[10px] text-slate-500">{agent.detail}</div><div className="mt-2 h-1 overflow-hidden rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-400" style={{width:agent.load}}/></div></div></div>)}</div>
            <p className="mt-4 border-t border-white/[.06] pt-3 text-[9px] text-slate-600">Illustrative agent roster · runtime health checks not connected</p>
          </div>

          <div className={panel + " p-4 md:p-5"}>
            <div className="flex items-center justify-between"><div><div className="text-[10px] font-semibold uppercase tracking-[.17em] text-slate-500">Operations</div><h2 className="mt-1 text-base font-semibold">System alerts</h2></div><span className="rounded-full bg-slate-700/50 px-2 py-1 text-[9px] text-slate-400">Preview</span></div>
            <div className="mt-4 space-y-3">
              <div className="flex gap-3 rounded-xl border border-amber-400/10 bg-amber-400/[.04] p-3"><Clock3 size={15} className="mt-0.5 shrink-0 text-amber-300"/><div><div className="text-xs font-medium text-slate-200">{scheduled.length} content items need attention</div><div className="mt-1 text-[10px] text-slate-500">Drafts and scheduled posts in the sample workspace.</div></div></div>
              <div className="flex gap-3 rounded-xl border border-cyan-400/10 bg-cyan-400/[.04] p-3"><Activity size={15} className="mt-0.5 shrink-0 text-cyan-300"/><div><div className="text-xs font-medium text-slate-200">Network telemetry unavailable</div><div className="mt-1 text-[10px] text-slate-500">Connect a gateway to enable measured health alerts.</div></div></div>
              <div className="flex gap-3 rounded-xl border border-emerald-400/10 bg-emerald-400/[.04] p-3"><CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-300"/><div><div className="text-xs font-medium text-slate-200">Workspace UI operational</div><div className="mt-1 text-[10px] text-slate-500">Dashboard preview is available.</div></div></div>
            </div>
          </div>

          <div className={panel + " p-4 md:p-5"}>
            <div className="flex items-center justify-between"><div><div className="text-[10px] font-semibold uppercase tracking-[.17em] text-slate-500">Usage analytics</div><h2 className="mt-1 text-base font-semibold">Cost pulse</h2></div><button onClick={() => setPeriod(period === "Last 7 days" ? "Last 30 days" : "Last 7 days")} className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-2 py-1.5 text-[10px] text-slate-400">{period}<ChevronDown size={12}/></button></div>
            <div className="mt-5 flex items-end justify-between"><div><div className="text-2xl font-semibold text-white">—</div><div className="mt-1 text-[10px] text-slate-500">Usage cost not connected</div></div><div className="rounded-lg bg-violet-400/10 p-2 text-violet-300"><CircleDollarSign size={18}/></div></div>
            <div className="mt-5 flex h-[94px] items-end gap-1.5">{activityBars.map((height, index) => <div key={index} className="flex-1 rounded-t-sm bg-gradient-to-t from-blue-700/70 to-violet-400/80 opacity-80" style={{height: height + "%"}}/>)}</div>
            <div className="mt-2 flex justify-between text-[9px] text-slate-600"><span>Mon</span><span>Wed</span><span>Fri</span><span>Sun</span></div>
            <div className="mt-4 rounded-lg border border-white/[.06] bg-white/[.025] p-3 text-[10px] leading-5 text-slate-500">Activity bars are decorative preview data. Connect model and provider billing to display real spend.</div>
          </div>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[.07] pt-4 text-[9px] tracking-wide text-slate-600"><span>LX OBSIDIAN LABS · SYNAPSE AI</span><span>COMMAND CENTER PREVIEW · LIVE PROVIDER TELEMETRY NOT CONNECTED</span></footer>
      </div>
    </div>
  )
}
