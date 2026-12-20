"use client";

import { ActivityCalendar } from "react-activity-calendar";
import { useTheme } from "next-themes";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { getContributionStats } from "../../server/actions";

const calendarTheme = {
  light: ["#ebedf0", "#a7f3d0", "#34d399", "#059669", "#065f46"],
  dark: ["#1e2430", "#064e3b", "#047857", "#10b981", "#6ee7b7"],
};

export default function ContributionGraph() {
  const { resolvedTheme } = useTheme();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["contribution-graph"],
    queryFn: getContributionStats,
    staleTime: 1000 * 60 * 5,
  });

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-[140px] w-full rounded-lg" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex min-h-[140px] items-center justify-center rounded-lg border border-dashed border-destructive/40 bg-destructive/5 px-4 text-center">
        <p className="flex items-center gap-2 text-sm font-medium text-destructive">
          <AlertCircle className="size-4 shrink-0" />
          Unable to load contribution history. Refresh the page to try again.
        </p>
      </div>
    );
  }

  if (!data || !data.contributions?.length) {
    return (
      <div className="flex min-h-[140px] items-center justify-center rounded-lg border border-dashed bg-muted/30 px-4 text-center">
        <p className="text-sm text-muted-foreground">No contributions recorded for the past year.</p>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold tabular-nums text-foreground">
            {data.totalContributions.toLocaleString()}
          </span>{" "}
          contributions in the last year
        </p>
        <span className="text-xs text-muted-foreground">Synced from GitHub</span>
      </div>

      <div className="w-full overflow-x-auto pb-1">
        <div className="w-full min-w-[680px] [&_article]:w-full [&_svg]:h-auto [&_svg]:w-full [&_.react-activity-calendar\_\_scroll-container]:w-full [&_.react-activity-calendar\_\_footer]:mt-3">
          <ActivityCalendar
            data={data.contributions}
            theme={calendarTheme}
            colorScheme={resolvedTheme === "dark" ? "dark" : "light"}
            blockMargin={4}
            blockSize={13}
            blockRadius={2}
            fontSize={12}
            showMonthLabels
            showWeekdayLabels
            labels={{
              totalCount: " ",
            }}
          />
        </div>
      </div>
    </div>
  );
}
