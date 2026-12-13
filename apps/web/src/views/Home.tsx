"use client"

import { useMemo, useState } from "react"
import {
  Activity, ArrowRight, Bot, CheckCircle2, AlertCircle,
  Clock3, Command, PlayCircle, Search, Workflow, Zap
} from "lucide-react"
import { useAppStore } from "@/store"

const panel = "rounded-2xl border border-white/[0.08] bg-[#0D1728]/90 shadow-[0_12px_40px_-22px_rgba(0,0,0,.8)]"
const muted = "text-slate-400"

function Metric({ title, value, detail, icon: Icon, tone }: {
  title: string; value: string; detail: string; icon: React.ElementType; tone: string
}) {
  return (
    <div className={panel + " p-4 md:p-5"}>
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-400">{title}</span>
        <span className={"flex h-9 w-9 items-center justify-center rounded-xl " + tone}><Icon size={17} /></span>
      </div>
      <div className="mt-3 text-2xl font-semibold tracking-tight text-white">{value}</div>
      <div className="mt-1 text-[11px] text-slate-500">{detail}</div>
    </div>
  )
}

function StatusPill({ status }: { status: string }) {
  const styles: Record<string, string> = {
    ready: "border-blue-400/20 bg-blue-400/10 text-blue-300",
    running: "border-cyan-400/20 bg-cyan-400/10 text-cyan-300",
    completed: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
    failed: "border-rose-400/20 bg-rose-400/10 text-rose-300",
    stopped: "border-slate-400/20 bg-slate-400/10 text-slate-300",
  }
  return <span className={"rounded-full border px-2 py-1 text-[9px] font-medium capitalize " + (styles[status] || styles.ready)}>{status}</span>
}

export function HomePage() {
  const setCurrentPage = useAppStore((s) => s.setCurrentPage)
  const agents = useAppStore((s) => s.agents)
  const workflows = useAppStore((s) => s.workflows)
  const executions = useAppStore((s) => s.executions)
  const [query, setQuery] = useState("")
  const activeAgents = agents.filter((agent) => agent.active)
  const runningWorkflows = workflows.filter((workflow) => workflow.status === "running")
  const failedWorkflows = workflows.filter((workflow) => workflow.status === "failed")
  const completedRuns = executions.filter((run) => run.status === "completed")
  const failedRuns = executions.filter((run) => run.status === "failed")
  const search = query.trim().toLowerCase()

  const recentRuns = useMemo(
    () => [...executions].sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()).slice(0, 6),
    [executions]
  )
  const visibleWorkflows = workflows.filter((item) => (item.name + " " + item.description + " " + item.agent).toLowerCase().includes(search))
  const visibleAgents = agents.filter((item) => (item.name + " " + item.specialty).toLowerCase().includes(search))

  const runActivity = useMemo(() => {
    const now = new Date()
    return Array.from({ length: 7 }, (_, index) => {
      const day = new Date(now)
      day.setHours(0, 0, 0, 0)
      day.setDate(day.getDate() - (6 - index))
      const next = new Date(day)
      next.setDate(next.getDate() + 1)
      const count = executions.filter((run) => {
        const started = new Date(run.startedAt).getTime()
        return started >= day.getTime() && started < next.getTime()
      }).length
      return { label: day.toLocaleDateString(undefined, { weekday: "short" }), count }
    })
  }, [executions])
  const maxActivity = Math.max(1, ...runActivity.map((day) => day.count))

  const workflowProgress = (steps: { status: string }[]) => {
    if (!steps.length) return 0
    return Math.round((steps.filter((step) => step.status === "completed").length / steps.length) * 100)
  }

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
            <p className={"mt-1 text-sm " + muted}>Live workspace state for agents, workflows and execution history.</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="flex min-w-0 items-center gap-2 rounded-xl border border-white/10 bg-[#0D1728] px-3 py-2.5 sm:w-[290px]">
              <Search size={15} className="shrink-0 text-slate-500" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search workflows, agents..." className="w-full bg-transparent text-xs text-slate-200 outline-none placeholder:text-slate-600" />
            </label>
            <button onClick={() => setCurrentPage("ai")} className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-950/40 transition hover:brightness-110">
              <Command size={14} /> Open AI Console <ArrowRight size={14} />
            </button>
          </div>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-400"><Activity size={14} className="text-emerald-300" /> Local workspace telemetry <span className="text-slate-600">·</span> Counts update from saved app state</div>
          <button onClick={() => setCurrentPage("settings")} className="inline-flex items-center gap-1 text-xs text-blue-300 hover:text-blue-200">Workspace settings <ArrowRight size={13} /></button>
        </div>

        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Metric title="Configured agents" value={String(agents.length).padStart(2, "0")} detail={activeAgents.length + " enabled · " + (agents.length - activeAgents.length) + " paused"} icon={Bot} tone="bg-cyan-400/10 text-cyan-300" />
          <Metric title="Workflow templates" value={String(workflows.length).padStart(2, "0")} detail={runningWorkflows.length + " currently running"} icon={Workflow} tone="bg-blue-400/10 text-blue-300" />
          <Metric title="Completed runs" value={String(completedRuns.length).padStart(2, "0")} detail={executions.length + " total recorded executions"} icon={CheckCircle2} tone="bg-emerald-400/10 text-emerald-300" />
          <Metric title="Failed items" value={String(failedRuns.length + failedWorkflows.length).padStart(2, "0")} detail={failedRuns.length + " runs · " + failedWorkflows.length + " workflows"} icon={AlertCircle} tone="bg-rose-400/10 text-rose-300" />
        </section>

        <section className="grid gap-4 2xl:grid-cols-[1.4fr_1fr]">
          <div className={panel + " p-4 md:p-5"}>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><div className="text-[10px] font-semibold uppercase tracking-[.17em] text-slate-500">Execution telemetry</div><h2 className="mt-1 text-base font-semibold text-white">Run activity · last 7 days</h2><p className="mt-1 text-xs text-slate-500">Calculated from saved workflow execution timestamps.</p></div>
              <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] text-slate-400">{executions.length} recorded runs</span>
            </div>
            <div className="mt-6 flex h-[170px] items-end gap-2 border-b border-white/[.07] pb-2">
              {runActivity.map((day) => <div key={day.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2">
                <span className="text-[10px] tabular-nums text-slate-400">{day.count || ""}</span>
                <div title={day.count + " runs"} className="w-full max-w-[54px] rounded-t-md bg-gradient-to-t from-blue-700 to-cyan-400 transition-all" style={{ height: day.count ? Math.max(8, (day.count / maxActivity) * 100) + "%" : "3px", opacity: day.count ? 1 : .22 }} />
                <span className="text-[9px] text-slate-500">{day.label}</span>
              </div>)}
            </div>
            {executions.length === 0 && <p className="mt-3 text-center text-[11px] text-slate-500">No executions recorded yet. Launch a workflow to start building real activity history.</p>}
          </div>

          <div className={panel + " p-4 md:p-5"}>
            <div className="flex items-center justify-between gap-3"><div><div className="text-[10px] font-semibold uppercase tracking-[.17em] text-slate-500">Workflow monitor</div><h2 className="mt-1 text-base font-semibold text-white">Pipeline status</h2></div><button onClick={() => setCurrentPage("workflows")} className="text-[11px] text-blue-300 hover:text-blue-200">Open workflows <ArrowRight className="ml-1 inline" size={12}/></button></div>
            <div className="mt-4 space-y-4">
              {visibleWorkflows.slice(0, 5).map((workflow) => {
                const progress = workflowProgress(workflow.steps)
                return <div key={workflow.id}>
                  <div className="flex items-center justify-between gap-2"><span className="truncate text-xs font-medium text-slate-200">{workflow.name}</span><StatusPill status={workflow.status}/></div>
                  <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] text-slate-500"><span className="truncate">{workflow.agent}</span><span>{progress}%</span></div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[.07]"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-300" style={{width: progress + "%"}}/></div>
                </div>
              })}
              {visibleWorkflows.length === 0 && <p className="py-6 text-center text-xs text-slate-500">{search ? "No workflows match this search." : "No workflows configured yet."}</p>}
            </div>
          </div>
        </section>

        <section className="grid gap-4 xl:grid-cols-[1fr_1.25fr]">
          <div className={panel + " p-4 md:p-5"}>
            <div className="flex items-center justify-between"><div><div className="text-[10px] font-semibold uppercase tracking-[.17em] text-slate-500">Agent fleet</div><h2 className="mt-1 text-base font-semibold text-white">Configured agents</h2></div><button onClick={() => setCurrentPage("agents")} className="text-[11px] text-blue-300">Manage <ArrowRight className="ml-1 inline" size={12}/></button></div>
            <div className="mt-4 space-y-3">
              {visibleAgents.slice(0, 5).map((agent) => <div key={agent.id} className="flex items-center gap-3 rounded-xl border border-white/[.06] bg-white/[.025] p-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300"><Bot size={16}/></span>
                <div className="min-w-0 flex-1"><div className="truncate text-xs font-medium text-slate-200">{agent.name}</div><div className="mt-1 truncate text-[10px] text-slate-500">{agent.specialty}</div></div>
                <span className={"text-[10px] " + (agent.active ? "text-emerald-300" : "text-slate-500")}>{agent.active ? "Enabled" : "Paused"}</span>
              </div>)}
              {visibleAgents.length === 0 && <p className="py-6 text-center text-xs text-slate-500">{search ? "No agents match this search." : "No agents configured yet."}</p>}
            </div>
          </div>

          <div className={panel + " p-4 md:p-5"}>
            <div className="flex items-center justify-between"><div><div className="text-[10px] font-semibold uppercase tracking-[.17em] text-slate-500">Execution ledger</div><h2 className="mt-1 text-base font-semibold text-white">Recent workflow runs</h2></div><button onClick={() => setCurrentPage("workflows")} className="text-[11px] text-blue-300">View workflows <ArrowRight className="ml-1 inline" size={12}/></button></div>
            <div className="mt-4 divide-y divide-white/[.06]">
              {recentRuns.map((run) => <div key={run.id} className="flex items-center gap-3 py-3">
                <span className={"flex h-8 w-8 shrink-0 items-center justify-center rounded-lg " + (run.status === "completed" ? "bg-emerald-400/10 text-emerald-300" : run.status === "failed" ? "bg-rose-400/10 text-rose-300" : "bg-slate-400/10 text-slate-300")}>{run.status === "completed" ? <CheckCircle2 size={15}/> : run.status === "failed" ? <AlertCircle size={15}/> : <Clock3 size={15}/>}</span>
                <div className="min-w-0 flex-1"><div className="truncate text-xs font-medium text-slate-200">{run.workflowName}</div><div className="mt-1 truncate text-[10px] text-slate-500">{run.summary || "No execution summary"} · {new Date(run.startedAt).toLocaleString()}</div></div>
                <StatusPill status={run.status}/>
              </div>)}
              {recentRuns.length === 0 && <div className="flex flex-col items-center justify-center py-9 text-center"><span className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-400/10 text-blue-300"><PlayCircle size={19}/></span><p className="text-xs font-medium text-slate-300">No workflow runs yet</p><p className="mt-1 max-w-xs text-[10px] leading-5 text-slate-500">Your completed and failed executions will appear here after the first run.</p><button onClick={() => setCurrentPage("workflows")} className="mt-3 text-[11px] text-blue-300">Explore workflows <ArrowRight className="ml-1 inline" size={12}/></button></div>}
            </div>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-3">
          <button onClick={() => setCurrentPage("workflows")} className="group rounded-xl border border-white/[.08] bg-[#0D1728] p-4 text-left transition hover:border-blue-400/30"><div className="flex items-center gap-2 text-blue-300"><Workflow size={16}/><span className="text-xs font-semibold text-slate-200">Build a workflow</span></div><p className="mt-2 text-[10px] leading-5 text-slate-500">Compose reusable multi-step processes and assign an agent.</p><ArrowRight className="mt-3 text-slate-500 transition group-hover:translate-x-1 group-hover:text-blue-300" size={15}/></button>
          <button onClick={() => setCurrentPage("agents")} className="group rounded-xl border border-white/[.08] bg-[#0D1728] p-4 text-left transition hover:border-blue-400/30"><div className="flex items-center gap-2 text-cyan-300"><Bot size={16}/><span className="text-xs font-semibold text-slate-200">Configure an agent</span></div><p className="mt-2 text-[10px] leading-5 text-slate-500">Tune specialist instructions and enable or pause agents.</p><ArrowRight className="mt-3 text-slate-500 transition group-hover:translate-x-1 group-hover:text-cyan-300" size={15}/></button>
          <button onClick={() => setCurrentPage("ai")} className="group rounded-xl border border-white/[.08] bg-[#0D1728] p-4 text-left transition hover:border-blue-400/30"><div className="flex items-center gap-2 text-violet-300"><Zap size={16}/><span className="text-xs font-semibold text-slate-200">Run an AI task</span></div><p className="mt-2 text-[10px] leading-5 text-slate-500">Open the console and start a focused task with your AI assistant.</p><ArrowRight className="mt-3 text-slate-500 transition group-hover:translate-x-1 group-hover:text-violet-300" size={15}/></button>
        </section>

        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[.07] pt-4 text-[9px] tracking-wide text-slate-600"><span>LX OBSIDIAN LABS · SYNAPSE AI</span><span>Workspace data is stored locally until live integrations are connected.</span></footer>
      </div>
    </div>
  )
}
