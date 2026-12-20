import React from "react";
import { CalendarDays, Flame, Trophy, Zap } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface ContributionStreakData {
  currentStreak: number;
  longestStreak: number;
  maxContributionsInADay: number;
  mostActiveDay: string;
}

interface ContributionStreakProps {
  isLoadingInsights: boolean;
  insights?: ContributionStreakData;
}

export default function ContributionStreak({
  isLoadingInsights,
  insights,
}: ContributionStreakProps) {
  const stats = [
    {
      label: "Current streak",
      icon: Flame,
      value: insights?.currentStreak ?? 0,
      suffix: insights?.currentStreak === 1 ? "day" : "days",
    },
    {
      label: "Longest streak",
      icon: Trophy,
      value: insights?.longestStreak ?? 0,
      suffix: insights?.longestStreak === 1 ? "day" : "days",
    },
    {
      label: "Peak in a day",
      icon: Zap,
      value: insights?.maxContributionsInADay ?? 0,
      suffix: insights?.maxContributionsInADay === 1 ? "commit" : "commits",
    },
    {
      label: "Most active day",
      icon: CalendarDays,
      value: insights?.mostActiveDay || "—",
      suffix: "",
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-x-6 gap-y-4 border-t pt-5 sm:grid-cols-4">
      {stats.map((stat) => (
        <div key={stat.label} className="flex flex-col gap-1">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <stat.icon className="size-3.5 shrink-0" />
            <span>{stat.label}</span>
          </div>

          {isLoadingInsights ? (
            <Skeleton className="mt-1 h-7 w-20" />
          ) : (
            <div className="flex items-baseline gap-1.5">
              <span className="text-xl font-semibold tracking-tight tabular-nums text-foreground">
                {typeof stat.value === "number" ? stat.value.toLocaleString() : stat.value}
              </span>
              {stat.suffix ? (
                <span className="text-xs text-muted-foreground">{stat.suffix}</span>
              ) : null}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
