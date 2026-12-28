"use client"

import { useState } from "react"
import { Sparkles, Copy, Save, Clock3, Hash, RefreshCw, CheckCircle2, AlertCircle, Send, Instagram, Linkedin, Facebook, Video, WandSparkles, ArrowUpRight, Eye } from "lucide-react"
import { templates, useAppStore } from "@/store"

const platforms = [
  { name: "Instagram", icon: Instagram }, { name: "Facebook", icon: Facebook },
  { name: "LinkedIn", icon: Linkedin }, { name: "TikTok", icon: Video }, { name: "X", icon: Hash },
]
const goals = ["Build awareness", "Drive engagement", "Generate leads", "Promote an offer", "Educate the audience"]
const tones = ["Conversational", "Professional", "Bold", "Helpful", "Playful"]

export function CreatePage() {
  const [prompt, setPrompt] = useState("")
  const [platform, setPlatform] = useState("Instagram")
  const [goal, setGoal] = useState("Build awareness")
  const [tone, setTone] = useState("Conversational")
  const [generated, setGenerated] = useState("")
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")
  const brand = useAppStore((s) => s.brand)

  async function handleGenerate() {
    if (!prompt.trim() || loading) return
    setLoading(true); setGenerated(""); setError(""); setNotice("")
    const brief = [
      "Create social media content using this brief:",
      "Platform: " + platform, "Objective: " + goal, "Brand voice: " + tone,
      brand.name ? "Brand: " + brand.name : "", brand.niche ? "Industry: " + brand.niche : "",
      brand.audience ? "Target audience: " + brand.audience : "",
      "User brief: " + prompt.trim(),
      "Write platform-appropriate copy. Keep claims grounded in the brief. Include a clear call to action where appropriate. Add relevant hashtags only when suitable. Do not invent prices, product features, results or testimonials."
    ].filter(Boolean).join("\n")
    try {
      const res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prompt: brief }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Generation failed")
      if (typeof data.content !== "string" || !data.content.trim()) throw new Error("The AI service returned an empty response.")
      setGenerated(data.content)
    } catch (err) { setError(err instanceof Error ? err.message : "Could not reach the generation service.") }
    finally { setLoading(false) }
  }

  function handleSaveDraft() {
    if (!generated.trim()) return
    try {
      const key = "synapse-social-drafts"
      const saved = JSON.parse(window.localStorage.getItem(key) || "[]")
      const drafts = Array.isArray(saved) ? saved : []
      drafts.unshift({ id: window.crypto?.randomUUID?.() || String(Date.now()), content: generated, brief: prompt, platform, goal, tone, savedAt: new Date().toISOString(), status: "draft" })
      window.localStorage.setItem(key, JSON.stringify(drafts.slice(0, 100)))
      setNotice("Draft saved on this device. It has not been published.")
    } catch { setError("Could not save the draft in this browser.") }
  }

  async function handleCopy() {
    try { await navigator.clipboard.writeText(generated); setNotice("Content copied to clipboard.") }
    catch { setError("Clipboard access was unavailable. Select and copy the text manually.") }
  }

  const ActiveIcon = platforms.find((item) => item.name === platform)?.icon || Instagram

  return (
    <div className="mx-auto max-w-[1320px] space-y-6 text-slate-100">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-white/[.07] pb-5">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[.2em] text-blue-300"><WandSparkles size={12}/> Creative workspace <span className="text-slate-700">/</span> AI-assisted</div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Content Studio</h1>
          <p className="mt-1 text-xs leading-5 text-slate-400">Create a strong idea once. Shape it for the platform and audience you want to reach.</p>
        </div>
        <div className="rounded-xl border border-white/[.07] bg-white/[.025] px-3 py-2 text-[10px] text-slate-400"><span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400"/> Draft mode · Nothing publishes automatically</div>
      </header>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(340px,.9fr)]">
        <section className="overflow-hidden rounded-2xl border border-white/[.07] bg-[#10141E]">
          <div className="border-b border-white/[.06] px-5 py-4"><div className="text-[9px] font-semibold uppercase tracking-[.18em] text-slate-500">01 · Define your post</div><h2 className="mt-1 text-sm font-semibold text-white">Set the direction</h2></div>
          <div className="space-y-5 p-5">
            <div>
              <div className="mb-2 text-[10px] font-medium text-slate-300">Choose a channel</div>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {platforms.map(({name,icon:Icon}) => <button key={name} onClick={() => setPlatform(name)} className={"flex flex-col items-center gap-2 rounded-xl border px-2 py-3 text-[10px] transition " + (platform===name ? "border-blue-400/40 bg-blue-500/[.12] text-blue-200" : "border-white/[.07] bg-white/[.02] text-slate-400 hover:border-white/20 hover:text-slate-200")}><Icon size={17}/>{name}</button>)}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-2 text-[10px] font-medium text-slate-300"><span>Campaign objective</span><select value={goal} onChange={(e)=>setGoal(e.target.value)} className="h-10 w-full rounded-xl border border-white/[.09] bg-[#0B0F18] px-3 text-xs text-slate-200 outline-none focus:border-blue-400/50">{goals.map((item)=><option key={item}>{item}</option>)}</select></label>
              <label className="space-y-2 text-[10px] font-medium text-slate-300"><span>Brand voice</span><select value={tone} onChange={(e)=>setTone(e.target.value)} className="h-10 w-full rounded-xl border border-white/[.09] bg-[#0B0F18] px-3 text-xs text-slate-200 outline-none focus:border-blue-400/50">{tones.map((item)=><option key={item}>{item}</option>)}</select></label>
            </div>
            {brand.name ? <div className="flex items-center gap-3 rounded-xl border border-blue-400/10 bg-blue-400/[.04] p-3"><div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-400/10 text-blue-300"><Sparkles size={15}/></div><div className="min-w-0"><div className="text-[10px] font-medium text-slate-200">Using {brand.name} brand context</div><div className="mt-0.5 truncate text-[9px] text-slate-500">{brand.niche || "Add an industry"} · {brand.audience || "Add your audience"}</div></div><button onClick={()=>useAppStore.getState().setCurrentPage("settings")} className="ml-auto text-[9px] font-semibold text-blue-300">Edit</button></div> : <button onClick={()=>useAppStore.getState().setCurrentPage("settings")} className="w-full rounded-xl border border-dashed border-white/10 px-3 py-3 text-left text-[10px] text-slate-500 transition hover:border-blue-400/30 hover:text-blue-200">+ Add brand context to make drafts more consistent</button>}
            <div>
              <div className="mb-2 flex items-center justify-between"><label htmlFor="synapse-content-brief" className="text-[10px] font-medium text-slate-300">What do you want to communicate?</label><span className="text-[9px] text-slate-600">{prompt.length} chars</span></div>
              <textarea id="synapse-content-brief" value={prompt} onChange={(e)=>setPrompt(e.target.value)} placeholder="Describe your offer, product, announcement, audience, key message and the action you want people to take..." className="min-h-[170px] w-full resize-y rounded-xl border border-white/[.09] bg-[#0B0F18] p-3 text-xs leading-6 text-slate-200 outline-none placeholder:text-slate-600 focus:border-blue-400/50"/>
            </div>
            <div>
              <div className="mb-2 text-[10px] font-medium text-slate-300">Start with a proven brief</div>
              <div className="flex flex-wrap gap-2">{templates.map((t)=><button key={t.id} onClick={()=>setPrompt(t.prompt)} className="rounded-lg border border-white/[.08] bg-white/[.025] px-3 py-2 text-[9px] text-slate-400 transition hover:border-blue-400/25 hover:text-blue-200"><Hash size={10} className="mr-1 inline"/>{t.name}</button>)}</div>
            </div>
            <button onClick={handleGenerate} disabled={!prompt.trim() || loading} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2E6BFF] px-4 py-3 text-xs font-semibold text-white shadow-lg shadow-blue-950/30 transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"><Sparkles size={15}/>{loading ? "Creating your draft..." : "Generate content"}</button>
            <p className="text-center text-[9px] text-slate-600">AI output is a draft. Review factual claims and brand fit before use.</p>
          </div>
        </section>

        <section className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-white/[.07] bg-[#10141E]">
            <div className="flex items-center justify-between border-b border-white/[.06] px-5 py-4"><div><div className="text-[9px] font-semibold uppercase tracking-[.18em] text-slate-500">02 · Preview</div><h2 className="mt-1 text-sm font-semibold text-white">Your post, in context</h2></div><span className="flex items-center gap-1.5 text-[9px] text-slate-500"><Eye size={12}/> Preview</span></div>
            <div className="p-5">
              <div className="mx-auto max-w-[430px] overflow-hidden rounded-2xl border border-white/[.09] bg-[#0B0F18]">
                <div className="flex items-center gap-3 border-b border-white/[.06] p-3"><div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-500/30 to-violet-500/20 text-blue-200"><ActiveIcon size={16}/></div><div className="min-w-0 flex-1"><div className="truncate text-[10px] font-semibold text-slate-200">{brand.name || "Your brand"}</div><div className="text-[9px] text-slate-500">{platform} · Preview only</div></div><span className="rounded-full border border-white/[.08] px-2 py-1 text-[8px] text-slate-500">Draft</span></div>
                <div className="min-h-[220px] p-4">
                  {generated ? <p className="whitespace-pre-wrap text-xs leading-6 text-slate-200">{generated}</p> : loading ? <div className="flex min-h-[180px] flex-col items-center justify-center text-center"><span className="h-6 w-6 animate-spin rounded-full border-2 border-blue-400/20 border-t-blue-400"/><p className="mt-3 text-xs text-slate-300">Building your first draft</p><p className="mt-1 text-[9px] text-slate-600">Applying platform, objective and tone</p></div> : <div className="flex min-h-[180px] flex-col items-center justify-center text-center"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/[.04] text-slate-600"><ActiveIcon size={20}/></div><p className="mt-3 text-xs font-medium text-slate-300">Your preview will appear here</p><p className="mt-1 max-w-[230px] text-[9px] leading-5 text-slate-600">Choose a platform, add your message and generate a draft to see it in context.</p></div>}
                </div>
                <div className="flex items-center gap-4 border-t border-white/[.06] px-4 py-3 text-slate-600"><span className="text-[9px]">♡ Like</span><span className="text-[9px]">◯ Comment</span><span className="text-[9px]">↗ Share</span></div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[9px] text-slate-500"><span>Platform: {platform}</span><span>Objective: {goal}</span></div>
            </div>
          </div>

          {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-rose-400/20 bg-rose-400/[.05] p-3 text-xs text-rose-200"><AlertCircle size={15} className="mt-0.5 shrink-0"/>{error}</div>}
          {notice && <div role="status" className="flex items-start gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/[.05] p-3 text-xs text-emerald-200"><CheckCircle2 size={15} className="mt-0.5 shrink-0"/>{notice}</div>}

          {generated && <div className="rounded-2xl border border-white/[.07] bg-[#10141E] p-4">
            <div className="mb-3 flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[.16em] text-slate-500"><CheckCircle2 size={12} className="text-emerald-300"/> Draft actions</div>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={handleCopy} className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-2.5 text-[10px] font-semibold text-white hover:bg-blue-500"><Copy size={13}/> Copy</button>
              <button onClick={handleSaveDraft} className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2.5 text-[10px] font-semibold text-slate-200 hover:bg-white/[.05]"><Save size={13}/> Save draft</button>
              <button onClick={handleGenerate} disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2.5 text-[10px] font-medium text-slate-300 hover:bg-white/[.05] disabled:opacity-40"><RefreshCw size={13}/> Regenerate</button>
              <button disabled title="Requires a verified social publishing integration." className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/[.06] px-3 py-2.5 text-[10px] font-medium text-slate-600"><Send size={13}/> Publish locked</button>
            </div>
            <div className="mt-3 flex items-start gap-2 text-[9px] leading-5 text-slate-500"><Clock3 size={12} className="mt-0.5 shrink-0"/> Publishing and scheduling remain locked until authorised platform connections and delivery confirmation are implemented.</div>
          </div>}
          {!generated && !loading && <div className="rounded-2xl border border-dashed border-white/[.09] p-4 text-[10px] leading-5 text-slate-500"><ArrowUpRight size={13} className="mr-1 inline text-blue-300"/> Pro tip: include one audience insight, one key message and one clear action in your brief.</div>}
        </section>
      </div>
    </div>
  )
}
