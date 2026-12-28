"use client"

import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import { HomePage } from "@/views/Home"
import { CreatePage } from "@/views/Create"
import { InboxPage } from "@/views/Inbox"
import { InsightsPage } from "@/views/Insights"
import { AIPage } from "@/views/AI"
import { SettingsPage } from "@/views/Settings"
import { NetworkPage } from "@/views/Network"
import { WorkflowsPage } from "@/views/Workflows"
import { AgentsPage } from "@/views/Agents"
import { FloatingAssistant } from "@/components/floating-assistant"
import { AuthGate } from "@/components/auth-gate"
import { useAppStore, type PageId } from "@/store"
import { Bell, ChevronDown, Command } from "lucide-react"

const pages: Record<PageId, React.ReactNode> = {
  home: <HomePage />, create: <CreatePage />, inbox: <InboxPage />, insights: <InsightsPage />,
  ai: <AIPage />, settings: <SettingsPage />, network: <NetworkPage />, workflows: <WorkflowsPage />, agents: <AgentsPage />,
}
const titles: Record<PageId, string> = {
  home: "Overview", create: "Content Studio", inbox: "Audience inbox", insights: "Analytics",
  ai: "AI Assistant", settings: "Settings", network: "Channels", workflows: "Campaigns", agents: "AI Agents",
}

export default function App() {
  const currentPage = useAppStore((s) => s.currentPage)

  return (
    <AuthGate>
      <SidebarProvider>
        <div className="flex min-h-screen bg-[#090C12]">
          <AppSidebar/>
          <main className="min-w-0 flex-1 overflow-auto">
            <div className="sticky top-0 z-30 flex h-[58px] items-center justify-between border-b border-white/[.07] bg-[#090C12]/90 px-4 backdrop-blur-xl sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <div className="md:hidden"><SidebarTrigger className="text-slate-400 hover:bg-white/[.06] hover:text-white"/></div>
                <div className="hidden h-5 w-px bg-white/10 md:block"/>
                <span className="truncate text-xs font-medium text-slate-200">{titles[currentPage]}</span>
                <span className="hidden text-[10px] text-slate-600 sm:inline">/</span>
                <span className="hidden text-[10px] text-slate-500 sm:inline">LX Obsidian workspace</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="hidden items-center gap-2 rounded-lg border border-white/[.07] bg-white/[.025] px-2.5 py-1.5 text-[9px] text-slate-500 sm:flex"><Command size={11}/> Workspace</div>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[.07] bg-white/[.025] text-slate-500" title="Notifications are not connected yet"><Bell size={14}/></div>
                <div className="flex h-8 items-center gap-2 rounded-lg border border-white/[.07] bg-white/[.025] px-2"><span className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-400/15 text-[9px] font-semibold text-blue-200">N</span><ChevronDown size={12} className="text-slate-500"/></div>
              </div>
            </div>
            <div className="p-4 sm:p-6">{pages[currentPage]}</div>
          </main>
        </div>
        <FloatingAssistant/>
      </SidebarProvider>
    </AuthGate>
  )
}
