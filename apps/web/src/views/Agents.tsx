"use client"

import { useState } from "react"
import { Bot, CheckCircle2, PauseCircle, Plus, Save, ShieldCheck, Sparkles, Trash2 } from "lucide-react"
import { useAppStore, type AgentProfile } from "@/store"

const panel = "rounded-2xl border border-white/[.08] bg-[#0D1728]/90 shadow-[0_12px_40px_-22px_rgba(0,0,0,.8)]"

export function AgentsPage() {
  const agents = useAppStore((s) => s.agents)
  const setAgents = useAppStore((s) => s.setAgents)
  const workflows = useAppStore((s) => s.workflows)
  const setWorkflows = useAppStore((s) => s.setWorkflows)
  const [selectedId, setSelectedId] = useState(agents[0]?.id || "")
  const [creating, setCreating] = useState(false)
  const [draftName, setDraftName] = useState("")
  const [draftSpecialty, setDraftSpecialty] = useState("")
  const selected = agents.find((agent) => agent.id === selectedId) || agents[0]
  const activeCount = agents.filter((agent) => agent.active).length

  function update(patch: Partial<AgentProfile>) {
    if (!selected) return
    setAgents(agents.map((agent) => agent.id === selected.id ? { ...agent, ...patch } : agent))
    if (patch.name && patch.name !== selected.name) setWorkflows(workflows.map((workflow) => workflow.agent === selected.name ? { ...workflow, agent: patch.name! } : workflow))
  }

  function createAgent() {
    const name = draftName.trim()
    if (!name) return
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now())
    const agent: AgentProfile = {
      id, name, specialty: draftSpecialty.trim() || "General task assistance",
      instructions: "Follow the assigned task carefully. State assumptions, do not invent evidence, and identify missing information.",
      active: true, createdAt: new Date().toISOString()
    }
    setAgents([...agents, agent])
    setSelectedId(id)
    setDraftName("")
    setDraftSpecialty("")
    setCreating(false)
  }

  function deleteAgent(agent: AgentProfile) {
    if (workflows.some((workflow) => workflow.agent === agent.name)) return
    const next = agents.filter((item) => item.id !== agent.id)
    setAgents(next)
    setSelectedId(next[0]?.id || "")
  }

  return (
    <div className="-m-6 min-h-screen bg-[#080E1A] px-4 py-5 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1500px] space-y-6">
        <header className="flex flex-col justify-between gap-4 border-b border-white/[.07] pb-5 sm:flex-row sm:items-end">
          <div><div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.2em] text-blue-300"><Bot size={13}/> Synapse AI / Agent operations</div><h1 className="text-2xl font-semibold tracking-tight md:text-[30px]">Agent registry</h1><p className="mt-1 text-sm text-slate-400">Define agent roles, operating instructions and availability for workflow execution.</p></div>
          <button onClick={()=>setCreating(!creating)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white"><Plus size={14}/> Register agent</button>
        </header>

        {creating && <section className={panel+" grid gap-3 p-5 md:grid-cols-2"}><div className="md:col-span-2"><h2 className="font-semibold">Register a new agent</h2><p className="mt-1 text-xs text-slate-500">Agent definitions are stored in this browser workspace and can be assigned to AI workflows.</p></div><input value={draftName} onChange={(e)=>setDraftName(e.target.value)} placeholder="Agent name" className="rounded-xl border border-white/10 bg-[#091222] px-3 py-2.5 text-sm outline-none focus:border-blue-400/50"/><input value={draftSpecialty} onChange={(e)=>setDraftSpecialty(e.target.value)} placeholder="Specialty" className="rounded-xl border border-white/10 bg-[#091222] px-3 py-2.5 text-sm outline-none focus:border-blue-400/50"/><div className="flex justify-end gap-2 md:col-span-2"><button onClick={()=>setCreating(false)} className="rounded-xl border border-white/10 px-3 py-2 text-xs text-slate-300">Cancel</button><button onClick={createAgent} disabled={!draftName.trim()} className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-40">Create agent</button></div></section>}

        <section className="grid gap-3 sm:grid-cols-3"><div className={panel+" p-4"}><div className="text-xs text-slate-400">Registered agents</div><div className="mt-2 text-2xl font-semibold">{agents.length}</div></div><div className={panel+" p-4"}><div className="text-xs text-slate-400">Enabled agents</div><div className="mt-2 text-2xl font-semibold text-emerald-300">{activeCount}</div></div><div className={panel+" p-4"}><div className="text-xs text-slate-400">Workflows assigned</div><div className="mt-2 text-2xl font-semibold">{workflows.filter((workflow)=>agents.some((agent)=>agent.name===workflow.agent)).length}</div></div></section>

        <section className="grid gap-4 xl:grid-cols-[340px_minmax(0,1fr)]">
          <aside className={panel+" p-4"}><div className="flex items-center justify-between"><h2 className="text-sm font-semibold">Agent roster</h2><span className="text-[10px] text-slate-500">{activeCount} active</span></div><div className="mt-3 space-y-2">{agents.map((agent)=> <button key={agent.id} onClick={()=>setSelectedId(agent.id)} className={"w-full rounded-xl border p-3 text-left transition "+(selected?.id===agent.id?"border-blue-400/40 bg-blue-400/[.08]":"border-white/[.06] bg-white/[.02] hover:bg-white/[.05]")}><div className="flex items-center justify-between gap-2"><span className="truncate text-xs font-semibold">{agent.name}</span><span className={"rounded-full px-2 py-1 text-[9px] "+(agent.active?"bg-emerald-400/10 text-emerald-300":"bg-slate-700/50 text-slate-400")}>{agent.active?"Enabled":"Paused"}</span></div><div className="mt-1 text-[10px] text-slate-500">{agent.specialty}</div></button>)}</div></aside>

          {selected ? <div className={panel+" p-5"}>
            <div className="flex flex-wrap items-start justify-between gap-3"><div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-400/10 text-blue-300"><Bot size={20}/></span><div><div className="text-[10px] uppercase tracking-[.17em] text-slate-500">Agent configuration</div><h2 className="mt-1 text-lg font-semibold">{selected.name}</h2></div></div><button onClick={()=>update({active:!selected.active})} className={"inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs "+(selected.active?"border-amber-400/20 bg-amber-400/[.06] text-amber-200":"border-emerald-400/20 bg-emerald-400/[.06] text-emerald-200")}>{selected.active?<PauseCircle size={14}/>:<CheckCircle2 size={14}/>} {selected.active?"Pause agent":"Enable agent"}</button></div>
            <div className="mt-6 grid gap-4 md:grid-cols-2"><label className="space-y-2"><span className="text-xs font-medium text-slate-400">Agent name</span><input value={selected.name} onChange={(e)=>update({name:e.target.value})} className="w-full rounded-xl border border-white/10 bg-[#091222] px-3 py-2.5 text-sm outline-none focus:border-blue-400/40"/></label><label className="space-y-2"><span className="text-xs font-medium text-slate-400">Specialty</span><input value={selected.specialty} onChange={(e)=>update({specialty:e.target.value})} className="w-full rounded-xl border border-white/10 bg-[#091222] px-3 py-2.5 text-sm outline-none focus:border-blue-400/40"/></label></div>
            <label className="mt-5 block space-y-2"><span className="text-xs font-medium text-slate-400">Operating instructions</span><textarea value={selected.instructions} onChange={(e)=>update({instructions:e.target.value})} rows={8} className="w-full rounded-xl border border-white/10 bg-[#091222] p-3 text-xs leading-6 text-slate-200 outline-none focus:border-blue-400/40"/></label>
            <div className="mt-4 rounded-xl border border-blue-400/10 bg-blue-400/[.04] p-3"><div className="flex items-center gap-2 text-xs font-medium text-blue-200"><ShieldCheck size={14}/> Execution boundary</div><p className="mt-1 text-[10px] leading-5 text-slate-500">These instructions shape AI-generated workflow outputs. They do not grant browser access, external tool permissions or authority to perform actions. Those capabilities require separate connections and approval policies.</p></div>
            <div className="mt-5 flex items-center justify-between border-t border-white/[.07] pt-4"><span className="text-[10px] text-slate-600">Changes save automatically in this browser workspace.</span><button onClick={()=>deleteAgent(selected)} disabled={workflows.some((workflow)=>workflow.agent===selected.name)||agents.length<=1} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-rose-300 hover:bg-rose-400/10 disabled:cursor-not-allowed disabled:opacity-30"><Trash2 size={13}/> Delete agent</button></div>
          </div> : <div className={panel+" flex min-h-64 items-center justify-center p-8 text-center text-xs text-slate-500"}><div><Sparkles size={24} className="mx-auto mb-2"/>Register or select an agent.</div></div>}
        </section>
        <footer className="flex flex-wrap justify-between gap-2 border-t border-white/[.07] pt-4 text-[9px] tracking-wide text-slate-600"><span>LX OBSIDIAN LABS · SYNAPSE AI</span><span>AGENT REGISTRY · WORKSPACE CONFIGURATION</span></footer>
      </div>
    </div>
  )
}
