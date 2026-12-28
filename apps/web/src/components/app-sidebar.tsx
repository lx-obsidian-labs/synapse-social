"use client"

import { Home, PenSquare, MessageSquare, BarChart3, Bot, Settings, PanelLeftClose, PanelLeft, ExternalLink, Network, Workflow, Sparkles, Layers3, X } from "lucide-react"
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarGroup, SidebarGroupLabel, useSidebar,
} from "@/components/ui/sidebar"
import { useAppStore, type PageId } from "@/store"

const groups: { label: string; items: { id: PageId; label: string; icon: React.ReactNode }[] }[] = [
  { label: "Workspace", items: [
    { id: "home", label: "Overview", icon: <Home size={18}/> },
    { id: "create", label: "Content Studio", icon: <PenSquare size={18}/> },
    { id: "workflows", label: "Campaigns", icon: <Workflow size={18}/> },
  ]},
  { label: "Engage & measure", items: [
    { id: "inbox", label: "Audience inbox", icon: <MessageSquare size={18}/> },
    { id: "insights", label: "Analytics", icon: <BarChart3 size={18}/> },
    { id: "network", label: "Channels", icon: <Network size={18}/> },
  ]},
  { label: "Intelligence", items: [
    { id: "ai", label: "AI Assistant", icon: <Sparkles size={18}/> },
    { id: "agents", label: "AI Agents", icon: <Bot size={18}/> },
    { id: "settings", label: "Settings", icon: <Settings size={18}/> },
  ]},
]

export function AppSidebar() {
  const currentPage = useAppStore((s) => s.currentPage)
  const setCurrentPage = useAppStore((s) => s.setCurrentPage)
  const { open, setOpen, isMobile } = useSidebar()

  return (
    <Sidebar className="border-r border-white/[.07] bg-[#0B0E15] text-slate-200">
      <SidebarHeader className="h-[72px] border-b border-white/[.07] px-4">
        <div className="flex w-full items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#4C83FF] to-[#2054D8] text-white shadow-lg shadow-blue-950/50"><Layers3 size={18}/></div>
          {open && <div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold tracking-tight text-white">Synapse Social</div><div className="mt-0.5 text-[9px] font-medium uppercase tracking-[.16em] text-slate-500">by LX Obsidian Labs</div></div>}{isMobile && <button onClick={() => setOpen(false)} aria-label="Close navigation" className="ml-auto flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-white/[.06] hover:text-white"><X size={15}/></button>}
        </div>
      </SidebarHeader>
      <SidebarContent className="px-3 py-4">
        {groups.map((group) => <SidebarGroup key={group.label} className="mb-4 px-0">
          {open && <SidebarGroupLabel className="mb-2 px-3 text-[9px] font-semibold uppercase tracking-[.18em] text-slate-600">{group.label}</SidebarGroupLabel>}
          <SidebarMenu>
            {group.items.map((item) => <SidebarMenuItem key={item.id}>
              <SidebarMenuButton isActive={currentPage === item.id} onClick={() => setCurrentPage(item.id)} title={!open ? item.label : undefined} className="mb-1 h-10 rounded-xl px-3 text-[12px] data-[active=true]:border data-[active=true]:border-blue-400/15 data-[active=true]:bg-blue-500/[.13] data-[active=true]:text-blue-200 data-[active=true]:shadow-none">
                <span className="shrink-0">{item.icon}</span>{open && <span>{item.label}</span>}
              </SidebarMenuButton>
            </SidebarMenuItem>)}
          </SidebarMenu>
        </SidebarGroup>)}
      </SidebarContent>
      <SidebarFooter className="block border-t border-white/[.07] px-3 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-blue-300/20 bg-blue-400/10 text-[11px] font-semibold text-blue-200">N</div>
          {open && <div className="min-w-0 flex-1"><div className="truncate text-xs font-medium text-slate-200">Workspace owner</div><div className="text-[9px] text-slate-500">Personal workspace</div></div>}
          {!isMobile && <button onClick={() => setOpen(!open)} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-white/[.06] hover:text-white" title={open ? "Collapse sidebar" : "Expand sidebar"}>{open ? <PanelLeftClose size={15}/> : <PanelLeft size={15}/>}</button>}
        </div>
        {open && <a href="https://www.lxobsidianportal.co.za" target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center justify-between rounded-lg border border-white/[.06] px-3 py-2 text-[10px] text-slate-500 transition hover:border-blue-400/20 hover:text-blue-200"><span>LX Obsidian Portal</span><ExternalLink size={12}/></a>}
      </SidebarFooter>
    </Sidebar>
  )
}
