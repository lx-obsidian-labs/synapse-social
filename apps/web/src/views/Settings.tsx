"use client"

import { Globe, Shield, Palette, Bot, Sparkles, ExternalLink, CheckCircle2, CircleDashed } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { useAppStore } from "@/store"

const AI_MODELS = [
  "meta/llama-3.1-8b-instruct",
  "meta/llama-3.3-70b-instruct",
  "meta/llama-3.2-11b-vision-instruct",
  "meta/llama-3.2-90b-vision-instruct",
  "nvidia/nemotron-3-ultra-550b-a55b",
]

export function SettingsPage() {
  const notifications = useAppStore((s) => s.notifications)
  const setNotifications = useAppStore((s) => s.setNotifications)
  const autoReply = useAppStore((s) => s.autoReply)
  const setAutoReply = useAppStore((s) => s.setAutoReply)
  const theme = useAppStore((s) => s.theme)
  const setTheme = useAppStore((s) => s.setTheme)
  const aiModel = useAppStore((s) => s.aiModel)
  const setAiModel = useAppStore((s) => s.setAiModel)
  const brand = useAppStore((s) => s.brand)
  const setBrand = useAppStore((s) => s.setBrand)

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      <header className="border-b border-border/70 pb-5">
        <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.2em] text-primary"><Shield size={13}/> Workspace control</div>
        <h1 className="text-3xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">Shape your brand workspace, preferences and AI setup. Social account connections will appear here after an authorised integration is completed.</p>
      </header>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs text-muted-foreground"><Globe size={15}/> Social channels</div>
          <div className="mt-3 flex items-center gap-2 text-sm font-semibold"><CircleDashed size={16} className="text-amber-500"/> No accounts connected</div>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">Connectors are not active in this workspace yet.</p>
        </div>
        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs text-muted-foreground"><Sparkles size={15}/> Brand foundation</div>
          <div className="mt-3 flex items-center gap-2 text-sm font-semibold">{brand.name.trim() ? <><CheckCircle2 size={16} className="text-emerald-500"/> Brand details started</> : <><CircleDashed size={16} className="text-muted-foreground"/> Not configured</>}</div>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">Add a name, niche and audience to guide generated content.</p>
        </div>
        <div className="rounded-2xl border border-border/80 bg-card p-4 shadow-sm">
          <div className="flex items-center gap-2 text-xs text-muted-foreground"><Bot size={15}/> AI generation</div>
          <div className="mt-3 flex items-center gap-2 text-sm font-semibold"><CheckCircle2 size={16} className="text-emerald-500"/> Workspace configured</div>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">Availability depends on deployment credentials and service limits.</p>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.1fr_.9fr]">
        <div className="space-y-5">
          <Card className="overflow-hidden">
            <CardHeader className="border-b bg-muted/20">
              <CardTitle className="flex items-center gap-2 text-base"><Sparkles size={17} className="text-primary"/> Brand profile</CardTitle>
              <p className="text-xs leading-5 text-muted-foreground">Give Synapse the context it needs to create relevant, consistent social content.</p>
            </CardHeader>
            <CardContent className="grid gap-4 p-5 sm:grid-cols-2">
              <div className="space-y-2"><Label htmlFor="brand-name">Brand name</Label><Input id="brand-name" value={brand.name} onChange={(event) => setBrand({ ...brand, name: event.target.value })} placeholder="Your business or creator name"/></div>
              <div className="space-y-2"><Label htmlFor="brand-niche">Industry / niche</Label><Input id="brand-niche" value={brand.niche} onChange={(event) => setBrand({ ...brand, niche: event.target.value })} placeholder="e.g. fitness, retail, technology"/></div>
              <div className="space-y-2 sm:col-span-2"><Label htmlFor="brand-audience">Target audience</Label><Input id="brand-audience" value={brand.audience} onChange={(event) => setBrand({ ...brand, audience: event.target.value })} placeholder="Who do you want to reach?"/></div>
              <p className="text-xs leading-5 text-muted-foreground sm:col-span-2">These details are workspace preferences. They are not a public profile and can be changed at any time.</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b bg-muted/20">
              <CardTitle className="flex items-center gap-2 text-base"><Globe size={17} className="text-primary"/> Social channels</CardTitle>
              <p className="text-xs leading-5 text-muted-foreground">Manage authorised social profiles from one place.</p>
            </CardHeader>
            <CardContent className="space-y-4 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed p-4">
                <div><div className="text-sm font-medium">No social accounts connected</div><p className="mt-1 text-xs text-muted-foreground">Facebook, Instagram, LinkedIn, TikTok and other channels will appear after OAuth setup.</p></div>
                <Badge variant="outline" className="gap-1.5"><CircleDashed size={12}/> Setup required</Badge>
              </div>
              <p className="text-xs leading-5 text-muted-foreground">We have not connected a social account or verified publishing permissions. No account is being represented as connected.</p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-5">
          <Card>
            <CardHeader className="border-b bg-muted/20"><CardTitle className="flex items-center gap-2 text-base"><Shield size={17} className="text-primary"/> Preferences</CardTitle></CardHeader>
            <CardContent className="space-y-4 p-5">
              <div className="flex items-center justify-between gap-4"><div><p className="text-sm font-medium">Notifications preference</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Workspace preference for future activity alerts.</p></div><Switch checked={notifications} onCheckedChange={setNotifications}/></div>
              <Separator/>
              <div className="flex items-center justify-between gap-4"><div><p className="text-sm font-medium">AI reply assistance</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Remember your preference for suggested replies. Nothing is sent automatically.</p></div><Switch checked={autoReply} onCheckedChange={setAutoReply}/></div>
              <Separator/>
              <div className="flex items-center justify-between gap-4"><div><p className="text-sm font-medium">Default AI tone</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Preferred writing style for future content tools.</p></div><Select defaultValue="professional"><SelectTrigger className="w-[140px]"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="professional">Professional</SelectItem><SelectItem value="casual">Casual</SelectItem><SelectItem value="friendly">Friendly</SelectItem><SelectItem value="humorous">Humorous</SelectItem></SelectContent></Select></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b bg-muted/20"><CardTitle className="flex items-center gap-2 text-base"><Palette size={17} className="text-primary"/> Appearance</CardTitle></CardHeader>
            <CardContent className="space-y-4 p-5">
              <div className="flex items-center justify-between gap-4"><div><p className="text-sm font-medium">Dark mode</p><p className="mt-1 text-xs text-muted-foreground">Choose your workspace appearance.</p></div><Switch checked={theme === "dark"} onCheckedChange={(value) => setTheme(value ? "dark" : "light")}/></div>
              <Separator/>
              <div className="flex items-center justify-between gap-4"><div><p className="text-sm font-medium">Language</p><p className="mt-1 text-xs text-muted-foreground">Interface language.</p></div><Select defaultValue="en"><SelectTrigger className="w-[140px]"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="en">English</SelectItem><SelectItem value="es">Spanish</SelectItem><SelectItem value="fr">French</SelectItem></SelectContent></Select></div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b bg-muted/20"><CardTitle className="flex items-center gap-2 text-base"><Bot size={17} className="text-primary"/> AI configuration</CardTitle></CardHeader>
            <CardContent className="space-y-4 p-5">
              <div className="space-y-2"><Label htmlFor="ai-model">Preferred model</Label><Select value={aiModel} onValueChange={setAiModel}><SelectTrigger id="ai-model" className="w-full"><SelectValue/></SelectTrigger><SelectContent>{AI_MODELS.map((model) => <SelectItem key={model} value={model}>{model}</SelectItem>)}</SelectContent></Select></div>
              <div className="rounded-xl border border-primary/15 bg-primary/[.04] p-3"><p className="text-sm font-medium">Server-side credentials</p><p className="mt-1 text-xs leading-5 text-muted-foreground">The web app reads NVIDIA_API_KEY from the deployment environment. Credentials are not entered into or stored in browser local storage.</p></div>
            </CardContent>
          </Card>
        </div>
      </div>

      <footer className="flex items-center justify-center gap-2 border-t border-border/70 pt-5 text-xs text-muted-foreground"><Sparkles size={13} className="text-primary"/> Built by <a href="https://www.lxobsidianportal.co.za" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-primary hover:underline">LX Obsidian Portal <ExternalLink size={12}/></a></footer>
    </div>
  )
}
