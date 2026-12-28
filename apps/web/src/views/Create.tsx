"use client"

import { useState } from "react"
import { Sparkles, Copy, Save, Hash, Check, RefreshCw } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { templates, useAppStore } from "@/store"

type Platform = "Instagram" | "Facebook" | "LinkedIn" | "TikTok" | "X"
type Goal = "Engagement" | "Brand awareness" | "Lead generation" | "Sales"
type Format = "Feed post" | "Short video script" | "Carousel outline" | "Story" | "Thread"

interface SavedDraft {
  id: string
  platform: Platform
  goal: Goal
  format: Format
  content: string
  createdAt: string
}

const DRAFTS_KEY = "synapse-social-content-drafts-v1"

export function CreatePage() {
  const brand = useAppStore((state) => state.brand)
  const [platform, setPlatform] = useState<Platform>("Instagram")
  const [goal, setGoal] = useState<Goal>("Engagement")
  const [format, setFormat] = useState<Format>("Feed post")
  const [audience, setAudience] = useState(brand.audience)
  const [prompt, setPrompt] = useState("")
  const [generated, setGenerated] = useState("")
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState("")

  async function handleGenerate() {
    if (!prompt.trim() || loading) return
    setLoading(true)
    setNotice("")
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: prompt.trim(),
          platform,
          goal,
          format,
          audience: audience.trim(),
          brandName: brand.name,
          niche: brand.niche,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || "Generation failed")
      setGenerated(typeof data.content === "string" ? data.content : "")
    } catch (error) {
      setNotice(error instanceof Error ? error.message : "Could not generate content.")
    } finally {
      setLoading(false)
    }
  }

  function handleSaveDraft() {
    if (!generated.trim()) return
    try {
      const existing = JSON.parse(window.localStorage.getItem(DRAFTS_KEY) || "[]")
      const drafts: SavedDraft[] = Array.isArray(existing) ? existing : []
      drafts.unshift({
        id: window.crypto?.randomUUID?.() || String(Date.now()),
        platform,
        goal,
        format,
        content: generated.trim(),
        createdAt: new Date().toISOString(),
      })
      window.localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts.slice(0, 50)))
      setNotice("Draft saved on this device. It has not been published.")
    } catch {
      setNotice("Draft could not be saved in this browser.")
    }
  }

  async function handleCopy() {
    if (!generated.trim()) return
    try {
      await navigator.clipboard.writeText(generated)
      setNotice("Content copied to clipboard.")
    } catch {
      setNotice("Clipboard access was blocked. Select the content and copy it manually.")
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
          <Sparkles size={14} /> Social publishing workspace
        </div>
        <h1 className="text-2xl font-bold">Content Studio</h1>
        <p className="mt-1 text-sm text-muted-foreground">Create platform-aware posts, scripts and campaign content for your brand.</p>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Build your post</CardTitle></CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="synapse-platform">Platform</Label>
              <select id="synapse-platform" value={platform} onChange={(event) => setPlatform(event.target.value as Platform)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option>Instagram</option><option>Facebook</option><option>LinkedIn</option><option>TikTok</option><option>X</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="synapse-goal">Campaign goal</Label>
              <select id="synapse-goal" value={goal} onChange={(event) => setGoal(event.target.value as Goal)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option>Engagement</option><option>Brand awareness</option><option>Lead generation</option><option>Sales</option>
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="synapse-format">Content format</Label>
              <select id="synapse-format" value={format} onChange={(event) => setFormat(event.target.value as Format)} className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm">
                <option>Feed post</option><option>Short video script</option><option>Carousel outline</option><option>Story</option><option>Thread</option>
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="synapse-brand">Brand</Label>
              <Input id="synapse-brand" value={brand.name} readOnly placeholder="Set your brand in Settings" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="synapse-audience">Target audience</Label>
              <Input id="synapse-audience" value={audience} onChange={(event) => setAudience(event.target.value)} placeholder="e.g. Local business owners" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Quick-start templates</Label>
            <div className="flex flex-wrap gap-2">
              {templates.map((template) => (
                <button key={template.id} onClick={() => setPrompt(template.prompt)} className="inline-flex items-center rounded-full border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground">
                  <Hash size={12} className="mr-1" />{template.name}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="synapse-brief">What should this content achieve?</Label>
            <Textarea id="synapse-brief" placeholder="Describe the topic, offer, key facts, call to action and any details that must be included. Do not include passwords or private customer information." className="min-h-[130px] resize-y text-sm" value={prompt} onChange={(event) => setPrompt(event.target.value)} />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{prompt.length} characters</span>
              <Button onClick={handleGenerate} disabled={!prompt.trim() || loading} className="gap-2">
                <Sparkles size={15} />{loading ? "Creating..." : "Generate content"}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {notice && <p role="status" className="text-sm text-muted-foreground">{notice}</p>}

      {generated ? (
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Sparkles size={16} className="text-primary" /> Editable {platform} {format.toLowerCase()}</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <Textarea aria-label="Generated social media content" className="min-h-[220px] resize-y text-sm leading-relaxed" value={generated} onChange={(event) => setGenerated(event.target.value)} />
            <div className="flex flex-wrap gap-2">
              <Button onClick={handleCopy} variant="default" className="gap-2"><Copy size={14} /> Copy content</Button>
              <Button onClick={handleSaveDraft} variant="outline" className="gap-2"><Save size={14} /> Save draft</Button>
              <Button onClick={handleGenerate} disabled={loading || !prompt.trim()} variant="ghost" className="gap-2"><RefreshCw size={14} /> Regenerate</Button>
            </div>
            <p className="text-xs text-muted-foreground">Publishing and timed scheduling are not connected yet. Saved drafts stay in this browser until a secure publishing integration is available.</p>
          </CardContent>
        </Card>
      ) : (
        <Card><CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <Sparkles size={36} className="mb-4 text-muted-foreground/40" />
          <h3 className="text-lg font-medium">Create content that fits the platform</h3>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">Choose a channel and campaign goal. Synapse will adapt the structure, tone, length and call to action to that format.</p>
        </CardContent></Card>
      )}
    </div>
  )
}
