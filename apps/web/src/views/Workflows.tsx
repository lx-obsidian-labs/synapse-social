"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { Activity, ExternalLink, ArrowDown, ArrowUp, Bot, CheckCircle2, Circle, Clock3, FilePlus2, History, Loader2, Play, Plus, ShieldCheck, Square, Trash2, Workflow, XCircle } from "lucide-react"
import { useAppStore, type WorkflowDefinition, type WorkflowExecution, type WorkflowStep } from "@/store"

const panel = "rounded-2xl border border-white/[.08] bg-[#0D1728]/90 shadow-[0_12px_40px_-22px_rgba(0,0,0,.8)]"
const btn = "inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[.04] px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/[.08] disabled:cursor-not-allowed disabled:opacity-40"

function patchWorkflow(id: string, patch: Partial<WorkflowDefinition>) {
  const store = useAppStore.getState()
  store.setWorkflows(store.workflows.map((workflow) => workflow.id === id ? { ...workflow, ...patch, updatedAt: new Date().toISOString() } : workflow))
}

function patchStep(workflow: WorkflowDefinition, stepId: string, patch: Partial<WorkflowStep>) {
  patchWorkflow(workflow.id, { steps: workflow.steps.map((step) => step.id === stepId ? { ...step, ...patch } : step) })
}

export function WorkflowsPage() {
  const workflows = useAppStore((s) => s.workflows)
  const agents = useAppStore((s) => s.agents)
  const aiModel = useAppStore((s) => s.aiModel)
  const activeAgents = agents.filter((agent) => agent.active)
  const executions = useAppStore((s) => s.executions)
  const setWorkflows = useAppStore((s) => s.setWorkflows)
  const setExecutions = useAppStore((s) => s.setExecutions)
  const [selectedId, setSelectedId] = useState(workflows[0]?.id || "")
  const [brief, setBrief] = useState("")
  const [newName, setNewName] = useState("")
  const [newDescription, setNewDescription] = useState("")
  const [newRole, setNewRole] = useState("Research Analyst")
  const [showCreate, setShowCreate] = useState(false)
  const [approved, setApproved] = useState(false)
  const [error, setError] = useState("")
  const [running, setRunning] = useState(false)
  const [extensionId, setExtensionId] = useState("")
  const [bridgeStatus, setBridgeStatus] = useState("")
  useEffect(() => { setExtensionId(window.localStorage.getItem("synapse-extension-id") || "") }, [])
  const controller = useRef<AbortController | null>(null)
  const selected = workflows.find((workflow) => workflow.id === selectedId) || workflows[0]
  const completedRuns = executions.filter((run) => run.status === "completed").length
  const pendingSteps = selected?.steps.filter((step) => step.status !== "completed").length || 0
  const recentRuns = useMemo(() => [...executions].reverse().slice(0, 8), [executions])

  function createWorkflow() {
    const name = newName.trim()
    if (!name) return
    const now = new Date().toISOString()
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now())
    const workflow: WorkflowDefinition = {
      id, name, description: newDescription.trim() || "A new workflow. Add clear instructions to each step before running.",
      agent: newRole, status: "ready", createdAt: now, updatedAt: now,
      steps: [{ id: id + "-step-1", title: "First step", instruction: "Complete the first task using the supplied brief. State assumptions and do not invent evidence.", status: "queued", output: "" }]
    }
    setWorkflows([...workflows, workflow])
    setSelectedId(id)
    setNewName("")
    setNewDescription("")
    setShowCreate(false)
    setApproved(false)
  }

  function addStep() {
    if (!selected || running) return
    const id = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now())
    const step: WorkflowStep = { id, title: "New step", instruction: "Describe the task this step should complete.", status: "queued", output: "" }
    patchWorkflow(selected.id, { steps: [...selected.steps, step] })
  }

  function removeStep(stepId: string) {
    if (!selected || running || selected.steps.length <= 1) return
    patchWorkflow(selected.id, { steps: selected.steps.filter((step) => step.id !== stepId) })
  }

  function moveStep(index: number, direction: -1 | 1) {
    if (!selected || running) return
    const next = [...selected.steps]
    const target = index + direction
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    patchWorkflow(selected.id, { steps: next })
  }

  async function runApprovedWorkflow() {
    if (!selected || !brief.trim() || !approved || running || selected.steps.length === 0) return
    const workflowId = selected.id
    const workflowName = selected.name
    const runId = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now())
    const startedAt = new Date().toISOString()
    const abort = new AbortController()
    controller.current = abort
    setRunning(true)
    setError("")
    patchWorkflow(workflowId, { status: "running", steps: selected.steps.map((step) => ({ ...step, status: "queued", output: "" })) })
    let context = "User brief:\n" + brief.trim()
    let finalOutput = ""
    let status: WorkflowExecution["status"] = "completed"
    try {
      for (const step of selected.steps) {
        if (abort.signal.aborted) throw new DOMException("Workflow stopped by user", "AbortError")
        patchWorkflow(workflowId, { steps: useAppStore.getState().workflows.find((item) => item.id === workflowId)!.steps.map((current) => current.id === step.id ? { ...current, status: "running" } : current) })
        const prompt = [
          "You are the " + selected.agent + " operating as one stage in a user-approved workflow called " + workflowName + ".",
          "Agent operating instructions: " + (useAppStore.getState().agents.find((agent) => agent.name === selected.agent)?.instructions || "Follow the task carefully, state assumptions, and do not invent evidence."),
          "Complete only the current workflow step. Do not claim to have browsed, called tools, changed external systems, or verified sources unless the supplied context proves it.",
          "Workflow step: " + step.title,
          "Instruction: " + step.instruction,
          "User brief and previous step outputs:\n" + context,
          "Return a useful, structured result for the next step. Identify assumptions and missing evidence."
        ].join("\n\n")
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: [{ role: "user", content: prompt }], model: aiModel }),
          signal: abort.signal
        })
        const data = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(data.error || "AI step failed with status " + response.status)
        const output = String(data.content || "").trim()
        if (!output) throw new Error("The AI returned an empty result for step: " + step.title)
        finalOutput = output
        context += "\n\nStep " + step.title + " output:\n" + output
        const current = useAppStore.getState().workflows.find((item) => item.id === workflowId)
        if (current) patchWorkflow(workflowId, { steps: current.steps.map((item) => item.id === step.id ? { ...item, status: "completed", output } : item) })
      }
    } catch (err) {
      status = abort.signal.aborted ? "stopped" : "failed"
      setError(abort.signal.aborted ? "Run stopped. Completed step outputs have been retained." : (err instanceof Error ? err.message : "Workflow execution failed."))
    } finally {
      const current = useAppStore.getState().workflows.find((item) => item.id === workflowId)
      if (current) patchWorkflow(workflowId, { status: status === "completed" ? "completed" : "ready", steps: current.steps.map((step) => step.status === "running" ? { ...step, status: "failed" } : step) })
      const run: WorkflowExecution = {
        id: runId, workflowId, workflowName, status, startedAt,
        completedAt: new Date().toISOString(),
        summary: status === "completed" ? finalOutput.slice(0, 500) : (status === "stopped" ? "Stopped by user. Completed step outputs remain in the workflow." : "Execution failed. Review the error and completed step outputs.")
      }
      setExecutions([...useAppStore.getState().executions, run])
      controller.current = null
      setRunning(false)
      setApproved(false)
    }
  }

  function stopRun() {
    controller.current?.abort()
  }

  return (
    <div className="-m-6 min-h-screen bg-[#080E1A] px-4 py-5 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1600px] space-y-6">
        <header className="flex flex-col justify-between gap-4 border-b border-white/[.07] pb-5 lg:flex-row lg:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.2em] text-blue-300"><Workflow size={13}/> Synapse AI / Orchestration</div>
            <h1 className="text-2xl font-semibold tracking-tight md:text-[30px]">Workflow studio</h1>
            <p className="mt-1 text-sm text-slate-400">Design multi-step AI workflows, review each instruction and approve every execution.</p>
          </div>
          <button onClick={() => setShowCreate(!showCreate)} className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-950/40"><Plus size={14}/> New workflow</button>
        </header>

        {showCreate && <section className={panel + " grid gap-3 p-5 md:grid-cols-2"}>
          <div className="md:col-span-2"><h2 className="font-semibold">Create workflow</h2><p className="mt-1 text-xs text-slate-500">Create a local workflow definition. It will not perform external actions without a separately connected tool.</p></div>
          <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Workflow name" className="rounded-xl border border-white/10 bg-[#091222] px-3 py-2.5 text-sm outline-none focus:border-blue-400/50"/>
          <select value={newRole} onChange={(e) => setNewRole(e.target.value)} className="rounded-xl border border-white/10 bg-[#091222] px-3 py-2.5 text-sm">{activeAgents.map((agent) => <option key={agent.id}>{agent.name}</option>)}</select>
          <textarea value={newDescription} onChange={(e) => setNewDescription(e.target.value)} placeholder="What should this workflow achieve?" rows={2} className="rounded-xl border border-white/10 bg-[#091222] px-3 py-2.5 text-sm outline-none focus:border-blue-400/50 md:col-span-2"/>
          <div className="flex justify-end gap-2 md:col-span-2"><button onClick={() => setShowCreate(false)} className={btn}>Cancel</button><button onClick={createWorkflow} disabled={!newName.trim()} className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-40">Create workflow</button></div>
        </section>}

        <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[{label:"Workflow definitions",value:String(workflows.length),icon:Workflow},{label:"Completed runs",value:String(completedRuns),icon:CheckCircle2},{label:"Execution history",value:String(executions.length),icon:History},{label:"Approval model",value:"Human gate",icon:ShieldCheck}].map((item) => <div key={item.label} className={panel + " p-4"}><div className="flex items-center justify-between text-xs text-slate-400"><span>{item.label}</span><item.icon size={16} className="text-blue-300"/></div><div className="mt-3 text-2xl font-semibold">{item.value}</div></div>)}
        </section>

        <section className="grid gap-4 xl:grid-cols-[330px_minmax(0,1fr)]">
          <aside className={panel + " p-4"}>
            <div className="flex items-center justify-between"><h2 className="text-sm font-semibold">Workflow library</h2><span className="text-[10px] text-slate-500">{workflows.length} total</span></div>
            <div className="mt-3 space-y-2">
              {workflows.map((workflow) => <button key={workflow.id} onClick={() => {setSelectedId(workflow.id);setApproved(false);setError("")}} className={"w-full rounded-xl border p-3 text-left transition " + (selected?.id === workflow.id ? "border-blue-400/40 bg-blue-400/[.08]" : "border-white/[.06] bg-white/[.02] hover:bg-white/[.05]")}>
                <div className="flex items-center justify-between gap-2"><span className="truncate text-xs font-semibold text-slate-100">{workflow.name}</span><span className={"h-2 w-2 shrink-0 rounded-full " + (workflow.status === "completed" ? "bg-emerald-400" : workflow.status === "running" ? "animate-pulse bg-blue-400" : workflow.status === "failed" ? "bg-rose-400" : "bg-slate-500")}/></div>
                <p className="mt-1 line-clamp-2 text-[10px] leading-4 text-slate-500">{workflow.description}</p>
                <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500"><span>{workflow.agent}</span><span>{workflow.steps.length} steps</span></div>
              </button>)}
              {workflows.length === 0 && <p className="rounded-xl border border-dashed border-white/10 p-4 text-center text-xs text-slate-500">No workflows yet.</p>}
            </div>
          </aside>

          {selected ? <div className="space-y-4">
            <div className={panel + " p-5"}>
              <div className="flex flex-col justify-between gap-3 md:flex-row md:items-start">
                <div className="min-w-0 flex-1"><div className="text-[10px] font-semibold uppercase tracking-[.17em] text-slate-500">Workflow definition</div><input value={selected.name} disabled={running} onChange={(e) => patchWorkflow(selected.id,{name:e.target.value})} className="mt-1 w-full bg-transparent text-xl font-semibold text-white outline-none disabled:opacity-70"/><textarea value={selected.description} disabled={running} onChange={(e) => patchWorkflow(selected.id,{description:e.target.value})} rows={2} className="mt-2 w-full resize-y bg-transparent text-xs leading-5 text-slate-400 outline-none disabled:opacity-70"/></div>
                <div className="flex items-center gap-2 rounded-xl border border-white/[.07] bg-white/[.025] px-3 py-2 text-xs text-slate-300"><Bot size={15} className="text-blue-300"/><select value={selected.agent} disabled={running} onChange={(e) => patchWorkflow(selected.id,{agent:e.target.value})} className="bg-transparent outline-none">{activeAgents.map((agent) => <option key={agent.id} className="bg-[#0D1728]">{agent.name}</option>)}</select></div>
              </div>
              <div className="mt-5 flex items-center justify-between"><div><h3 className="text-sm font-semibold">Execution steps</h3><p className="mt-1 text-[10px] text-slate-500">Each step receives the user brief and the preceding step outputs.</p></div><button disabled={running} onClick={addStep} className={btn}><Plus size={13}/> Add step</button></div>
              <div className="mt-3 space-y-3">
                {selected.steps.map((step,index) => <div key={step.id} className="rounded-xl border border-white/[.07] bg-[#091222]/80 p-3">
                  <div className="flex items-center gap-2"><span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-400/10 text-[10px] font-semibold text-blue-300">{index+1}</span><input value={step.title} disabled={running} onChange={(e)=>patchStep(selected,step.id,{title:e.target.value})} className="min-w-0 flex-1 bg-transparent text-xs font-semibold outline-none disabled:opacity-70"/><span className="text-[10px] text-slate-500">{step.status}</span><button title="Move step up" disabled={running||index===0} onClick={()=>moveStep(index,-1)} className="text-slate-500 hover:text-white disabled:opacity-20"><ArrowUp size={13}/></button><button title="Move step down" disabled={running||index===selected.steps.length-1} onClick={()=>moveStep(index,1)} className="text-slate-500 hover:text-white disabled:opacity-20"><ArrowDown size={13}/></button><button title="Remove step" disabled={running||selected.steps.length===1} onClick={()=>removeStep(step.id)} className="text-slate-500 hover:text-rose-300 disabled:opacity-20"><Trash2 size={13}/></button></div>
                  <textarea value={step.instruction} disabled={running} onChange={(e)=>patchStep(selected,step.id,{instruction:e.target.value})} rows={2} className="mt-2 w-full resize-y rounded-lg border border-white/[.05] bg-white/[.02] p-2 text-[11px] leading-5 text-slate-300 outline-none focus:border-blue-400/30 disabled:opacity-70"/>
                  {step.output && <details className="mt-2 rounded-lg border border-emerald-400/10 bg-emerald-400/[.03] p-3"><summary className="cursor-pointer text-[10px] font-medium text-emerald-300">View step output</summary><pre className="mt-2 whitespace-pre-wrap break-words font-sans text-[11px] leading-5 text-slate-300">{step.output}</pre></details>}
                </div>)}
              </div>
            </div>

            <div className={panel + " p-5"}>
              <div className="flex items-center gap-2"><ShieldCheck size={16} className="text-blue-300"/><h3 className="text-sm font-semibold">Run approval gate</h3></div>
              <p className="mt-1 text-xs leading-5 text-slate-500">Review the workflow steps, provide a task brief and explicitly approve the AI run. This run only generates text through the configured AI endpoint; it does not execute browser or external tools.</p>
              <textarea value={brief} onChange={(e)=>setBrief(e.target.value)} disabled={running} rows={3} placeholder="Describe the task, subject, audience, constraints and expected output..." className="mt-4 w-full rounded-xl border border-white/10 bg-[#091222] p-3 text-xs leading-5 text-slate-200 outline-none placeholder:text-slate-600 focus:border-blue-400/40 disabled:opacity-60"/>
              <label className="mt-3 flex cursor-pointer items-start gap-2 text-xs text-slate-400"><input type="checkbox" checked={approved} disabled={running} onChange={(e)=>setApproved(e.target.checked)} className="mt-0.5 accent-blue-500"/><span>I reviewed this workflow and approve sending the brief and step instructions to the configured AI provider.</span></label>
              {error && <div role="alert" className="mt-3 flex items-start gap-2 rounded-xl border border-rose-400/20 bg-rose-400/[.06] p-3 text-xs text-rose-200"><XCircle size={14} className="mt-0.5 shrink-0"/>{error}</div>}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3"><span className="text-[10px] text-slate-600">AI execution · sequential · user-approved</span>{running ? <button onClick={stopRun} className="inline-flex items-center gap-2 rounded-xl border border-rose-400/20 bg-rose-400/10 px-4 py-2.5 text-xs font-semibold text-rose-200"><Square size={13}/> Stop run</button> : <button onClick={runApprovedWorkflow} disabled={!approved||!brief.trim()||selected.steps.length===0} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"><Play size={13}/> Approve & run workflow</button>}</div>
            </div>

            <div className={panel + " p-5"}>
              <div className="flex items-center gap-2"><Bot size={16} className="text-violet-300"/><h3 className="text-sm font-semibold">Browser agent handoff</h3></div>
              <p className="mt-1 text-xs leading-5 text-slate-500">Send this approved workflow to the installed Synapse browser extension. The extension must be open, and it will ask for a second confirmation before the browser agent starts.</p>
              <label className="mt-4 block space-y-2"><span className="text-xs font-medium text-slate-400">Chrome extension ID</span><input value={extensionId} onChange={(e)=>{setExtensionId(e.target.value.trim());window.localStorage.setItem("synapse-extension-id",e.target.value.trim())}} placeholder="Paste the ID from chrome://extensions" className="w-full rounded-xl border border-white/10 bg-[#091222] px-3 py-2.5 font-mono text-xs outline-none focus:border-violet-400/40"/></label>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><span className="text-[10px] text-slate-500">Two approval gates · browser actions remain under extension control</span><button onClick={async()=>{
                setBridgeStatus("")
                if(!approved||!brief.trim()||!selected||!extensionId){setBridgeStatus("Approve the workflow, enter a task brief and provide the extension ID.");return}
                const runtime = (globalThis as typeof globalThis & { chrome?: { runtime?: { sendMessage: (id:string,msg:unknown,cb:(response:any)=>void)=>void; lastError?: {message?:string} } } }).chrome?.runtime
                if(!runtime?.sendMessage){setBridgeStatus("Chrome extension messaging is unavailable. Open this dashboard in Chrome or Edge with the Synapse extension installed.");return}
                const objective = [
                  "Execute this approved Synapse dashboard workflow in the browser.",
                  "Workflow: "+selected.name,
                  "Description: "+selected.description,
                  "Assigned agent: "+selected.agent,
                  "Agent instructions: "+(agents.find((agent)=>agent.name===selected.agent)?.instructions||"Follow the task carefully and state assumptions."),
                  "User brief: "+brief.trim(),
                  "Workflow steps:",
                  ...selected.steps.map((step,index)=>(index+1)+". "+step.title+" — "+step.instruction),
                  "Respect all browser-side confirmation prompts. Do not perform sensitive or irreversible actions without explicit confirmation at the point of action."
                ].join("\n\n")
                setBridgeStatus("Sending request to Synapse extension…")
                runtime.sendMessage(extensionId,{type:"SYNAPSE_WORKFLOW_REQUEST",payload:{workflowName:selected.name,objective,requestId:crypto.randomUUID()}},(response)=>{
                  const error=runtime.lastError?.message
                  setBridgeStatus(error?"Connection failed: "+error:(response?.success?"Accepted by browser agent: "+String(response.result||"mission started"):response?.error||"No response from the browser extension. Open its side panel and try again."))
                })
              }} disabled={!approved||!brief.trim()||!extensionId||running} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"><ExternalLink size={13}/> Send to browser agent</button></div>
              {bridgeStatus&&<p role="status" className="mt-3 rounded-lg border border-violet-400/15 bg-violet-400/[.05] p-3 text-xs text-violet-200">{bridgeStatus}</p>}
              <p className="mt-3 text-[10px] leading-5 text-slate-600">Supported dashboard origins: lxobsidianportal.co.za and localhost:3000. Other deployment domains must be explicitly added to the extension manifest and origin allowlist.</p>
            </div>
          </div> : <div className={panel + " flex min-h-64 items-center justify-center p-8 text-center text-xs text-slate-500"}><div><FilePlus2 size={26} className="mx-auto mb-2 text-slate-600"/>Select or create a workflow to begin.</div></div>}
        </section>

        <section className={panel + " p-5"}>
          <div className="flex items-center justify-between"><div><div className="text-[10px] font-semibold uppercase tracking-[.17em] text-slate-500">Audit trail</div><h2 className="mt-1 text-sm font-semibold">Recent executions</h2></div><History size={16} className="text-slate-500"/></div>
          <div className="mt-3 divide-y divide-white/[.06]">
            {recentRuns.map((run)=> <div key={run.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3"><span className={"flex h-8 w-8 items-center justify-center rounded-lg "+(run.status==="completed"?"bg-emerald-400/10 text-emerald-300":run.status==="failed"?"bg-rose-400/10 text-rose-300":"bg-amber-400/10 text-amber-300")}>{run.status==="completed"?<CheckCircle2 size={15}/>:run.status==="failed"?<XCircle size={15}/>:<Square size={13}/>}</span><div><div className="text-xs font-medium text-slate-200">{run.workflowName}</div><div className="mt-1 text-[10px] text-slate-500">{new Date(run.startedAt).toLocaleString()} · {run.status}</div></div></div><p className="max-w-2xl text-[10px] leading-5 text-slate-500">{run.summary}</p></div>)}
            {recentRuns.length===0&&<div className="py-6 text-center text-xs text-slate-500">No executions yet. Approve a workflow run to create the first history entry.</div>}
          </div>
        </section>
        <footer className="flex flex-wrap justify-between gap-2 border-t border-white/[.07] pt-4 text-[9px] tracking-wide text-slate-600"><span>LX OBSIDIAN LABS · SYNAPSE AI</span><span>WORKFLOW STUDIO · LOCAL WORKSPACE STATE · AI PROVIDER EXECUTION</span></footer>
      </div>
    </div>
  )
}
