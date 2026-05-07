import { Link, usePage } from "@inertiajs/react";
import {
  LayoutDashboard,
  FolderKanban,
  Settings as SettingsIcon,
  Hospital,
  Users as UsersIcon,
  History,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/Components/ui/sidebar";

import type { PageProps } from "@/types";

const workspaceItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard, exact: true },
  { title: "Projects", url: "/projects", icon: FolderKanban },
];

const adminItems = [
  { title: "User Management", url: "/users", icon: UsersIcon },
  { title: "Master Settings", url: "/master-settings", icon: SettingsIcon },
  { title: "Audit Logs", url: "/audit-logs", icon: History },
];

export const AppSidebar = () => {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";

  const { url, props } = usePage<PageProps>();

  const isAdmin = props.auth?.user?.role === "admin";

  const isActive = (itemUrl: string, exact?: boolean) =>
    exact ? url === itemUrl : url === itemUrl || url.startsWith(itemUrl + "/");

  const renderItems = (items: typeof workspaceItems) => (
    <SidebarMenu className="px-2 gap-1">
      {items.map((item) => (
        <SidebarMenuItem key={item.title}>
          <SidebarMenuButton
            asChild
            isActive={isActive(item.url, item.exact)}
            className="h-10 transition-all"
          >
            <Link href={item.url} className="flex items-center gap-3">
              <item.icon className="h-4.5 w-4.5" />
              {!collapsed && <span className="font-medium">{item.title}</span>}
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );

  return (
    <Sidebar collapsible="icon">
      {/* HEADER */}
      <SidebarHeader className="border-b border-sidebar-border/50">
        <div className="flex items-center gap-3 px-3 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
            <Hospital className="h-5 w-5" />
          </div>

          {!collapsed && (
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-bold">TRUST</span>
              <span className="text-[10px] uppercase tracking-[0.1em] text-sidebar-foreground/60 mt-1.5 truncate">
                Project Dashboard
              </span>
            </div>
          )}
        </div>
      </SidebarHeader>

      {/* CONTENT */}
      <SidebarContent>
        {/* Workspace */}
        <SidebarGroup>
          <SidebarGroupLabel className="px-4 text-[10px] font-bold uppercase tracking-[0.15em] text-sidebar-foreground/50">
            Workspace
          </SidebarGroupLabel>
          <SidebarGroupContent>
            {renderItems(workspaceItems)}
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Admin */}
        {isAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel className="px-4 text-[10px] font-bold uppercase tracking-[0.15em] text-sidebar-foreground/50">
              Administration
            </SidebarGroupLabel>
            <SidebarGroupContent>
              {renderItems(adminItems)}
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      {/* FOOTER */}
      <SidebarFooter className="border-t border-sidebar-border/50">
        {!collapsed && (
          <p className="px-4 py-4 text-[10px] italic text-sidebar-foreground/40">
            v1.0.4-stable · Enterprise Preview
          </p>
        )}
      </SidebarFooter>
    </Sidebar>
  );
};