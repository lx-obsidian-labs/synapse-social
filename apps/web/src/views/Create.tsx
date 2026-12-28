"use client"

import { useState } from "react"
import { Sparkles, Copy, Save, Clock, Hash, RefreshCw, CheckCircle2, AlertCircle, Send } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { templates } from "@/store"

const platforms = ["Instagram", "Facebook", "LinkedIn", "TikTok", "X", "Multi-platform"]
const goals = ["Build awareness", "Drive engagement", "Generate leads", "Promote an offer", "Educate the audience"]
const tones = ["Professional", "Conversational", "Bold", "Helpful", "Playful"]

export function CreatePage() {
  const [prompt, setPrompt] = useState("")
  const [platform, setPlatform] = useState("Instagram")
  const [goal, setGoal] = useState("Build awareness")
  const [tone, setTone] = useState("Conversational")
  const [generated, setGenerated] = useState("")
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")

  async function handleGenerate() {
    if (!prompt.trim() || loading) return
    setLoading(true)
    setGenerated("")
    setError("")
    setNotice("")
    const brief = [
      "Create social media content using this brief:",
      "Platform: " + platform,
      "Objective: " + goal,
      "Brand voice: " + tone,
      "User brief: " + prompt.trim(),
      "Write platform-appropriate copy. Keep claims grounded in the brief. Include a clear call to action where appropriate. Add relevant hashtags only when suitable. Do not invent prices, product features, results or testimonials."
    ].join("\n")
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: brief }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Generation failed")
      if (typeof data.content !== "string" || !data.content.trim()) throw new Error("The AI service returned an empty response.")
      setGenerated(data.content)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reach the generation service.")
    } finally {
      setLoading(false)
    }
  }

  function handleSaveDraft() {
    if (!generated.trim() || generated.startsWith("Error:")) return
    try {
      const key = "synapse-social-drafts"
      const saved = JSON.parse(window.localStorage.getItem(key) || "[]")
      const drafts = Array.isArray(saved) ? saved : []
      drafts.unshift({ id: window.crypto?.randomUUID?.() || String(Date.now()), content: generated, brief: prompt, platform, goal, tone, savedAt: new Date().toISOString(), status: "draft" })
      window.localStorage.setItem(key, JSON.stringify(drafts.slice(0, 100)))
      setNotice("Draft saved on this device. It has not been published.")
    } catch {
      setError("Could not save the draft in this browser.")
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(generated)
      setNotice("Content copied to clipboard.")
    } catch {
      setError("Clipboard access was unavailable. Select and copy the text manually.")
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.18em] text-primary"><Sparkles size={13}/> Synapse Social · Content Studio</div>
        <h1 className="text-2xl font-bold tracking-tight">Create content with purpose.</h1>
        <p className="mt-1 text-sm text-muted-foreground">Shape an AI brief around your platform, campaign goal and brand voice. Review every draft before publishing.</p>
      </header>

      <Card>
        <CardHeader><CardTitle className="text-base">Build your content brief</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <label className="space-y-2 text-xs font-medium"><span>Platform</span><select value={platform} onChange={(e) => setPlatform(e.target.value)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">{platforms.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="space-y-2 text-xs font-medium"><span>Campaign objective</span><select value={goal} onChange={(e) => setGoal(e.target.value)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">{goals.map((item) => <option key={item}>{item}</option>)}</select></label>
            <label className="space-y-2 text-xs font-medium"><span>Brand voice</span><select value={tone} onChange={(e) => setTone(e.target.value)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">{tones.map((item) => <option key={item}>{item}</option>)}</select></label>
          </div>
          <div>
            <div className="mb-2 text-xs font-medium">Start with a template</div>
            <div className="flex flex-wrap gap-2">{templates.map((t) => <button key={t.id} onClick={() => setPrompt(t.prompt)} className="inline-flex items-center rounded-full border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"><Hash size={12} className="mr-1"/> {t.name}</button>)}</div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium" htmlFor="synapse-content-brief">What do you want to communicate?</label>
            <Textarea id="synapse-content-brief" placeholder="Describe your product, announcement, audience, key message, offer and the action you want people to take. Avoid including claims you cannot verify." className="min-h-[150px] resize-y text-sm" value={prompt} onChange={(e) => setPrompt(e.target.value)}/>
            <div className="flex flex-wrap items-center justify-between gap-3"><span className="text-xs text-muted-foreground">{prompt.length} characters · Be specific for stronger results</span><Button onClick={handleGenerate} disabled={!prompt.trim() || loading} className="gap-2"><Sparkles size={16}/>{loading ? "Creating draft..." : "Generate content"}</Button></div>
          </div>
        </CardContent>
      </Card>

      {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"><AlertCircle size={16} className="mt-0.5 shrink-0"/>{error}</div>}
      {notice && <div role="status" className="flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-sm text-emerald-600"><CheckCircle2 size={16} className="mt-0.5 shrink-0"/>{notice}</div>}

      {generated && <Card>
        <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Sparkles size={16} className="text-primary"/> Draft preview <span className="ml-auto rounded-full border px-2 py-1 text-[10px] font-medium text-muted-foreground">{platform}</span></CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-xl border bg-card p-4"><p className="whitespace-pre-wrap text-sm leading-relaxed">{generated}</p></div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleCopy} variant="default" className="gap-2"><Copy size={14}/> Copy content</Button>
            <Button onClick={handleSaveDraft} variant="outline" className="gap-2"><Save size={14}/> Save draft</Button>
            <Button onClick={handleGenerate} disabled={loading || !prompt.trim()} variant="outline" className="gap-2"><RefreshCw size={14}/> Regenerate</Button>
            <Button disabled title="Connect and verify a supported social account before publishing is enabled." variant="outline" className="gap-2"><Send size={14}/> Publish unavailable</Button>
            <Button disabled title="Scheduling will be enabled after a verified publishing integration is available." variant="outline" className="gap-2"><Clock size={14}/> Schedule unavailable</Button>
          </div>
          <p className="text-[11px] leading-5 text-muted-foreground">Publishing and scheduling are intentionally disabled until an authorised platform connection and delivery confirmation are implemented. Saved drafts stay in this browser.</p>
        </CardContent>
      </Card>}

      {!generated && !loading && <Card><CardContent className="flex flex-col items-center justify-center py-12 text-center"><Sparkles size={36} className="mb-4 text-muted-foreground/40"/><h3 className="text-base font-semibold">Your next post starts here.</h3><p className="mt-2 max-w-md text-sm text-muted-foreground">Choose a platform and objective, add the important details, then generate a draft you can review, copy or save.</p></CardContent></Card>}
      {loading && <Card><CardContent className="flex items-center justify-center gap-3 py-8 text-sm text-muted-foreground"><span className="h-4 w-4 animate-spin rounded-full border-2 border-primary/30 border-t-primary"/> Building your content draft...</CardContent></Card>}
    </div>
  )
}
