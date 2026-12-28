"use client"

import { useState } from "react"
import {
  Activity, ArrowUpRight, Bot, ChevronDown, HelpCircle, Loader2, CheckCircle2, AlertCircle,
  Cpu, FileText, Gauge, Globe2, Lock, Network, Paperclip,
  PenSquare, Search, Send, ShieldCheck, Sparkles, Workflow, Zap
} from "lucide-react"
import { useAppStore } from "@/store"

interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
}

const suggestions = [
  { icon: <PenSquare size={14} />, text: "Draft a social campaign" },
  { icon: <Gauge size={14} />, text: "Analyse recent performance" },
  { icon: <Network size={14} />, text: "Map an automation workflow" },
  { icon: <FileText size={14} />, text: "Summarise a document" },
]

const activity = [
  { title: "Workspace ready", detail: "Chat interface initialised", time: "SESSION", tone: "blue" },
  { title: "Human approval policy", detail: "Sensitive actions require review", time: "POLICY", tone: "violet" },
  { title: "Agent orchestration", detail: "Connect a runtime to enable live tasks", time: "WAITING", tone: "amber" },
]

export function AIPage() {
  const aiModel = useAppStore((s) => s.aiModel)
  const agents = useAppStore((s) => s.agents)
  const activeAgentCount = agents.filter((agent) => agent.active).length
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "0",
      role: "assistant",
      content: "Welcome to Synapse. I can help you reason through research, content, workflows and operational tasks. What are we working on?",
    },
  ])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [activityText, setActivityText] = useState("")
  const [activityState, setActivityState] = useState<"idle" | "working" | "done" | "error">("idle")

  async function handleSend() {
    if (!input.trim() || loading) return
    const userMsg: ChatMessage = { id: Date.now().toString(), role: "user", content: input.trim() }
    const nextMessages = [...messages, userMsg]
    setMessages(nextMessages)
    setInput("")
    setLoading(true)
    setActivityState("working")
    setActivityText("Sending request to Synapse AI service…")
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((message) => ({ role: message.role, content: message.content })),
          model: aiModel,
        }),
      })
      setActivityText("Reading AI response…")
      const data = await res.json()
      const reply = res.ok ? data.content : `Request failed: ${data.error || "The AI service is unavailable"}`
      setMessages((previous) => [...previous, { id: Date.now().toString() + "-assistant", role: "assistant", content: reply }])
      setActivityState(res.ok ? "done" : "error")
      setActivityText(res.ok ? "Response received. No browser or external actions were run for this chat request." : "The request failed. No browser or external actions were run.")
    } catch {
      setActivityState("error")
      setActivityText("Could not reach the Synapse server. No task was executed.")
      setMessages((previous) => [...previous, {
        id: Date.now().toString() + "-error",
        role: "assistant",
        content: "I couldn't reach the Synapse server. Check your connection and server configuration, then try again.",
      }])
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="-m-6 flex min-h-[calc(100vh-0px)] flex-col bg-[#090B12] text-slate-100 xl:h-screen xl:min-h-[720px]">
      <header className="flex min-h-[68px] items-center justify-between gap-4 border-b border-white/[.07] px-5 py-3 lg:px-7">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.2em] text-blue-300">
            <Sparkles size={13} /> Synapse workspace <span className="text-slate-600">/</span> AI console
          </div>
          <h1 className="mt-1 text-lg font-semibold tracking-tight text-white">Command your workspace</h1>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-lg border border-white/10 bg-white/[.025] px-3 py-2 text-[11px] text-slate-400 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Session ready
          </span>
          <button className="flex items-center gap-2 rounded-lg border border-white/10 bg-[#11141D] px-3 py-2 text-[11px] text-slate-300 hover:border-blue-400/30">
            <Cpu size={14} className="text-blue-300" /> <span className="max-w-[120px] truncate">{aiModel}</span> <ChevronDown size={13}/>
          </button>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 xl:grid-cols-1">
        <section className="flex min-h-[620px] min-w-0 flex-col border-r border-white/[.06] xl:min-h-0">
          <div className="flex items-center justify-between border-b border-white/[.05] px-5 py-3 lg:px-7">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-300"><Bot size={18}/></div>
              <div>
                <div className="text-xs font-semibold text-slate-100">Synapse Assistant</div>
                <div className="mt-0.5 text-[10px] text-slate-500">Reasoning workspace · Human-controlled execution</div>
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-500"><Lock size={12}/> Private session</div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-7 lg:px-10">
            <div className="mx-auto flex w-full max-w-[850px] flex-col gap-6">
              {messages.map((message) => (
                <div key={message.id} className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}>
                  {message.role === "assistant" && <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-300"><Sparkles size={15}/></div>}
                  <div className={`max-w-[86%] rounded-2xl px-4 py-3.5 text-[13px] leading-6 shadow-lg sm:max-w-[78%] ${message.role === "user" ? "border border-blue-400/20 bg-blue-600/20 text-blue-50" : "border border-white/[.07] bg-[#11151F] text-slate-300"}`}>
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-blue-400/20 bg-blue-500/10 text-blue-300"><Sparkles size={15}/></div>
                  <div className="rounded-2xl border border-white/[.07] bg-[#11151F] px-4 py-3.5">
                    <div className="flex items-center gap-2 text-xs text-slate-400"><span className="flex gap-1"><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-400"/><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-400 [animation-delay:120ms]"/><i className="h-1.5 w-1.5 animate-bounce rounded-full bg-blue-400 [animation-delay:240ms]"/></span> Synapse is thinking</div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {messages.length === 1 && (
            <div className="mx-auto flex w-full max-w-[850px] flex-wrap gap-2 px-4 pb-4 sm:px-7 lg:px-10">
              {suggestions.map((suggestion) => (
                <button key={suggestion.text} onClick={() => setInput(suggestion.text)} className="inline-flex items-center gap-2 rounded-full border border-white/[.09] bg-[#11151F] px-3 py-2 text-[11px] text-slate-400 transition hover:border-blue-400/30 hover:text-blue-200">
                  <span className="text-blue-300">{suggestion.icon}</span>{suggestion.text}
                </button>
              ))}
            </div>
          )}

          <div aria-live="polite" aria-atomic="true" className="border-t border-white/[.05] bg-[#0B0E16] px-4 pt-2 sm:px-7 lg:px-10">
            {(loading || activityText) && <div className="mx-auto flex w-full max-w-[850px] items-center gap-2 py-1.5 text-[10px] text-slate-500">
              {activityState === "working" ? <Loader2 size={12} className="animate-spin text-blue-300"/> : activityState === "done" ? <CheckCircle2 size={12} className="text-emerald-300"/> : <AlertCircle size={12} className={activityState === "error" ? "text-rose-300" : "text-slate-500"}/>}
              <span>{activityText}</span>
            </div>}
          </div>
          <form onSubmit={(event) => { event.preventDefault(); void handleSend() }} className="border-t border-white/[.07] bg-[#0B0E16] px-4 py-4 sm:px-7 lg:px-10">
            <div className="mx-auto flex w-full max-w-[850px] items-end gap-2 rounded-2xl border border-white/[.10] bg-[#11151F] p-2 shadow-[0_12px_40px_-24px_rgba(0,0,0,.9)] focus-within:border-blue-400/40">
              <button type="button" aria-label="Attachments are not enabled yet" title="Attachments are not enabled yet" className="mb-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-500"><Paperclip size={16}/></button>
              <textarea value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void handleSend() } }} rows={1} placeholder="Ask Synapse to research, plan, create or analyse..." className="max-h-36 min-h-10 flex-1 resize-y bg-transparent px-1 py-2 text-[13px] text-slate-200 outline-none placeholder:text-slate-600"/>
              <button type="submit" disabled={!input.trim() || loading} aria-label="Send message" className="mb-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-950/40 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"><Send size={15}/></button>
            </div>
            <p className="mx-auto mt-2 max-w-[850px] text-[9px] text-slate-600">AI output can be inaccurate. Review important decisions and approve external actions before execution.</p>
          </form>
        </section>

        <aside className="hidden">
          <div className="border-b border-white/[.06] px-5 py-4">
            <div className="flex items-center justify-between">
              <div className="text-[10px] font-semibold uppercase tracking-[.18em] text-slate-400">Workspace signals</div>
              <button title="About workspace signals" className="text-slate-600 hover:text-slate-300"><HelpCircle size={14}/></button>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-xl border border-white/[.07] bg-[#11151F] p-3">
                <div className="text-[10px] text-slate-500">Configured agents</div>
                <div className="mt-1 text-xl font-semibold text-white">{String(agents.length).padStart(2,"0")}</div>
                <div className="mt-1 text-[9px] text-slate-500">Profiles</div>
              </div>
              <div className="rounded-xl border border-white/[.07] bg-[#11151F] p-3">
                <div className="text-[10px] text-slate-500">Marked active</div>
                <div className="mt-1 text-xl font-semibold text-white">{String(activeAgentCount).padStart(2,"0")}</div>
                <div className="mt-1 text-[9px] text-slate-500">Agent settings</div>
              </div>
            </div>
          </div>

          <div className="border-b border-white/[.06] p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-semibold text-slate-200">Quick tools</h2>
              <span className="text-[9px] uppercase tracking-wider text-slate-600">Workspace</span>
            </div>
            <div className="space-y-2">
              {[
                { icon: <Workflow size={15}/>, title: "Workflow builder", sub: "Design an execution path" },
                { icon: <Globe2 size={15}/>, title: "Network intelligence", sub: "Review routing configuration" },
                { icon: <Search size={15}/>, title: "Research & retrieval", sub: "Prepare a source-led brief" },
                { icon: <ShieldCheck size={15}/>, title: "Approval controls", sub: "Keep actions human-reviewed" },
              ].map((tool) => (
                <div key={tool.title} className="flex items-center gap-3 rounded-xl border border-white/[.06] bg-[#11151F] p-3 transition hover:border-blue-400/20">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/10 text-blue-300">{tool.icon}</div>
                  <div className="min-w-0 flex-1"><div className="text-[11px] font-medium text-slate-200">{tool.title}</div><div className="mt-0.5 text-[9px] text-slate-500">{tool.sub}</div></div>
                  <ArrowUpRight size={13} className="text-slate-600"/>
                </div>
              ))}
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-xs font-semibold text-slate-200">Agent activity log</h2>
              <span className="flex items-center gap-1 text-[9px] text-slate-600"><Activity size={11}/> Session</span>
            </div>
            <div className="space-y-3">
              {activity.map((item) => (
                <div key={item.title} className="relative flex gap-3">
                  <div className={`mt-1 h-2 w-2 shrink-0 rounded-full ${item.tone === "blue" ? "bg-blue-400" : item.tone === "violet" ? "bg-violet-400" : "bg-amber-400"}`}/>
                  <div className="min-w-0 flex-1 border-b border-white/[.05] pb-3">
                    <div className="flex items-center justify-between gap-2"><span className="text-[11px] font-medium text-slate-300">{item.title}</span><span className="text-[8px] tracking-wider text-slate-600">{item.time}</span></div>
                    <p className="mt-1 text-[10px] leading-4 text-slate-500">{item.detail}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 rounded-xl border border-blue-400/15 bg-blue-500/[.06] p-3">
              <div className="flex items-center gap-2 text-[10px] font-semibold text-blue-200"><Zap size={13}/> Runtime connection</div>
              <p className="mt-1.5 text-[10px] leading-5 text-slate-500">The activity feed is a session preview. Live agent execution and tool telemetry appear after the runtime is connected.</p>
              <div className="mt-3 flex items-center gap-1.5 text-[9px] text-amber-300"><span className="h-1.5 w-1.5 rounded-full bg-amber-400"/> Awaiting runtime</div>
            </div>
          </div>
          <div className="border-t border-white/[.06] px-5 py-3 text-[9px] text-slate-600">LX OBSIDIAN LABS · SYNAPSE AI</div>
        </aside>
      </div>
    </div>
  )
}
