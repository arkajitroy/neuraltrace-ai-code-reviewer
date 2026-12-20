"use client";

import { ChevronRight, Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import type { Route } from "next";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

type TopNavProps = {
  links: {
    title: string;
    href: string;
    isActive?: boolean;
    disabled?: boolean;
  }[];
};

export function DashboardTopNavbar({ links }: TopNavProps) {
  const pathname = usePathname();
  const current = links.find((l) => pathname === l.href || pathname.startsWith(`${l.href}/`));

  return (
    <div className="flex items-center gap-3">
      <div className="lg:hidden">
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button size="icon" variant="outline" className="size-8" aria-label="Open navigation menu">
              <Menu className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="bottom" align="start" className="min-w-44">
            {links.map(({ title, href, disabled }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <DropdownMenuItem key={href} asChild disabled={disabled}>
                  <Link
                    href={href as Route}
                    className={cn(active ? "font-medium text-foreground" : "text-muted-foreground")}
                  >
                    {title}
                  </Link>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <nav aria-label="Breadcrumb" className="hidden items-center gap-1.5 text-sm lg:flex">
        <Link href="/dashboard" className="text-muted-foreground transition-colors hover:text-foreground">
          Workspace
        </Link>
        <ChevronRight className="size-3.5 text-muted-foreground/60" />
        <span className="font-medium text-foreground">{current?.title ?? "Overview"}</span>
      </nav>
    </div>
  );
}
