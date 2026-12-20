"use client";

import Link from "next/link";
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail, useSidebar } from "@/components/ui/sidebar";
import { BrandLogo } from "@/components/custom/brand-logo";
import { sidebarData } from "../../constants/sidebar-data";
import { NavGroup } from "./navigation-group";
import NavUser from "./navigation-user";

export default function DashboardSidebar() {
  const { state, isMobile } = useSidebar();
  const isCollapsed = state === "collapsed" && !isMobile;

  return (
    <Sidebar collapsible="icon" variant="inset">
      <SidebarHeader className="px-3 py-3">
        <Link
          href="/dashboard"
          className={
            isCollapsed
              ? "flex h-8 w-full items-center justify-center rounded-md transition-opacity hover:opacity-80"
              : "flex h-8 items-center rounded-md px-1 transition-opacity hover:opacity-80"
          }
          aria-label="NeuralTrace dashboard"
        >
          <BrandLogo variant={isCollapsed ? "mark" : "full"} className={isCollapsed ? "h-6" : "h-6"} />
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {sidebarData.navGroups.map((props) => (
          <NavGroup key={props.title} {...props} />
        ))}
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={sidebarData.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
