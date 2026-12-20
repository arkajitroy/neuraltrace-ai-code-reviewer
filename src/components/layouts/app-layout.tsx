import { PropsWithChildren } from "react";
import { cn } from "@/lib/utils";
import { SidebarInset, SidebarProvider } from "../ui/sidebar";
import DashboardSidebar from "@/_module/dashboard/components/dashboard-sidebar";
import DashboardHeader from "@/_module/dashboard/components/dashboard-header";

export default function AppLayout({ children }: PropsWithChildren) {
  return (
    <SidebarProvider>
      <DashboardSidebar />
      <SidebarInset
        className={cn(
          "@container/content min-w-0",
          "has-data-[layout=fixed]:h-svh",
          "peer-data-[variant=inset]:has-data-[layout=fixed]:h-[calc(100svh-(var(--spacing)*4))]",
        )}
      >
        <DashboardHeader />
        <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col p-4 md:p-6 lg:p-8">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
