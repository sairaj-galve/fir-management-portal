import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LayoutDashboard, MessageSquarePlus, FileClock, History, Bot, Settings, LogOut, FileCheck2, Database } from "lucide-react";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarTrigger, useSidebar,
} from "@/components/ui/sidebar";
import { Emblem } from "@/components/fir/Emblem";
import { FirStoreProvider, SESSION_KEY } from "@/lib/fir-store";
import { DEMO_OFFICER } from "@/lib/fir-data";

export const Route = createFileRoute("/_app")({
  component: AppLayout,
});

const items = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "New Complaint", url: "/complaint/new", icon: MessageSquarePlus },
  { title: "History", url: "/history", icon: History },
  { title: "FIR Drafts", url: "/drafts", icon: FileClock },
  { title: "FIR Saved", url: "/fir-saved", icon: FileCheck2 },
  { title: "FIR Database", url: "/fir-database", icon: Database },
  { title: "AI Assistance", url: "/assistant", icon: Bot },
  { title: "Settings", url: "/settings", icon: Settings },
] as const;

function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const path = useRouterState({ select: (r) => r.location.pathname });
  const navigate = useNavigate();
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2 px-1 py-1">
          <Emblem className="h-8 w-8 shrink-0" />
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate font-serif text-sm font-bold">e-FIR Portal</p>
              <p className="truncate text-xs text-sidebar-foreground/70">Officer Console</p>
            </div>
          )}
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/60">Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={path === item.url || path.startsWith(`${item.url}/`)} tooltip={item.title}
                    className="data-[active=true]:bg-sidebar-primary data-[active=true]:text-sidebar-primary-foreground">
                    <Link to={item.url}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Sign out" onClick={() => { localStorage.removeItem(SESSION_KEY); navigate({ to: "/" }); }}>
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

function AppLayout() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    // Simulated demo login only — not real authentication.
    if (!localStorage.getItem(SESSION_KEY)) navigate({ to: "/" });
    else setReady(true);
  }, [navigate]);

  return (
    <FirStoreProvider>
      <SidebarProvider>
        <div className="flex min-h-screen w-full">
          <AppSidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="h-1 bg-saffron" />
            <header className="flex h-14 items-center gap-3 border-b bg-card px-3">
              <SidebarTrigger aria-label="Toggle sidebar" />
              <p className="hidden min-w-0 truncate text-sm text-muted-foreground sm:block">{DEMO_OFFICER.station}</p>
              <div className="ml-auto flex items-center gap-3">
                <div className="min-w-0 text-right">
                  <p className="truncate text-sm font-semibold">{DEMO_OFFICER.name}</p>
                  <p className="truncate text-xs text-muted-foreground">Badge {DEMO_OFFICER.badge}</p>
                </div>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">AD</div>
              </div>
            </header>
            <main className="flex-1 p-4 md:p-6">{ready ? <Outlet /> : null}</main>
          </div>
        </div>
      </SidebarProvider>
    </FirStoreProvider>
  );
}
