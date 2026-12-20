"use client";

import { PropsWithChildren, useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

type DashboardHeaderLayoutProps = PropsWithChildren &
  React.HTMLAttributes<HTMLElement> & {
    fixed?: boolean;
    ref?: React.Ref<HTMLElement>;
  };

export function DashboardHeaderLayout({ fixed = true, children, className, ...props }: DashboardHeaderLayoutProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (!fixed) return;
    const onScroll = () => {
      setScrolled((document.body.scrollTop || document.documentElement.scrollTop) > 4);
    };

    onScroll();
    document.addEventListener("scroll", onScroll, { passive: true });
    return () => document.removeEventListener("scroll", onScroll);
  }, [fixed]);

  return (
    <header
      className={cn(
        "z-40 flex h-14 shrink-0 items-center border-b bg-background/95 backdrop-blur-sm transition-colors",
        fixed && "sticky top-0",
        scrolled ? "border-border" : "border-border/60",
        className,
      )}
      {...props}
    >
      <div className="flex w-full items-center gap-3 px-4 md:px-6">
        <SidebarTrigger variant="ghost" size="icon" className="size-8 shrink-0" />
        <Separator orientation="vertical" className="h-5" />
        {children}
      </div>
    </header>
  );
}
