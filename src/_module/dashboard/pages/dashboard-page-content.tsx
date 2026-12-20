"use client";

import { useQuery } from "@tanstack/react-query";
import {
  getDashboardStatistics,
  getMonthlyActivity,
  getRecentRepositories,
  getContributionInsights,
} from "../server/actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  GitBranch,
  GitCommit,
  GitPullRequest,
  MessageSquare,
  FolderGit2,
  Star,
  Clock,
  ArrowUpRight,
  Code2,
  AlertCircle,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import ContributionGraph from "../components/visualizations/contribution-graph";
import { formatDistanceToNowStrict } from "date-fns";
import Link from "next/link";
import ContributionStreak from "../components/visualizations/contribution-streak";
import { UrlObject } from "url";
import PageHeader from "@/components/custom/page-header";

export default function DashboardPageContent() {
  const {
    data: statistics,
    isLoading: isLoadingStatistics,
    isError: isErrorStatistics,
  } = useQuery({
    queryKey: ["dashboard-statistics"],
    queryFn: async () => await getDashboardStatistics(),
  });

  const { data: insights, isLoading: isLoadingInsights } = useQuery({
    queryKey: ["contribution-insights"],
    queryFn: async () => await getContributionInsights(),
  });

  const {
    data: monthlyActivity,
    isLoading: isLoadingMonthlyActivity,
    isError: isErrorMonthlyActivity,
  } = useQuery({
    queryKey: ["monthly-activity"],
    queryFn: async () => await getMonthlyActivity(),
  });

  const {
    data: recentRepos,
    isLoading: isLoadingRecentRepos,
    isError: isErrorRecentRepos,
  } = useQuery({
    queryKey: ["recent-repositories"],
    queryFn: async () => await getRecentRepositories(),
  });

  const kpis = [
    {
      label: "Repositories",
      value: statistics?.totalRepos ?? 0,
      helper: "Connected",
      icon: GitBranch,
    },
    {
      label: "Commits",
      value: statistics?.totalCommits ?? 0,
      helper: "Last 12 months",
      icon: GitCommit,
    },
    {
      label: "Pull requests",
      value: statistics?.totalPRs ?? 0,
      helper: "All time",
      icon: GitPullRequest,
    },
    {
      label: "AI reviews",
      value: statistics?.totalReviews ?? 0,
      helper: "Generated",
      icon: MessageSquare,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Dashboard"
        description="Overview of your coding activity, connected repositories, and AI pull request reviews."
        actions={
          <Button asChild size="sm" variant="outline">
            <Link href="/repositories">Manage repositories</Link>
          </Button>
        }
      />

      {/* KPI Summary Strip */}
      <section
        aria-label="Key metrics"
        className="grid grid-cols-2 divide-y rounded-xl border bg-card sm:divide-y-0 lg:grid-cols-4 lg:divide-x"
      >
        {kpis.map((item) => (
          <div key={item.label} className="flex flex-col gap-1 px-5 py-3.5 sm:px-6 sm:py-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted-foreground">{item.label}</span>
              <item.icon className="size-3.5 text-muted-foreground/70" />
            </div>

            {isLoadingStatistics ? (
              <Skeleton className="my-0.5 h-7 w-14" />
            ) : isErrorStatistics ? (
              <span className="text-sm text-destructive">Unavailable</span>
            ) : (
              <span className="text-2xl font-semibold tracking-tight tabular-nums text-foreground">
                {item.value.toLocaleString()}
              </span>
            )}

            <span className="text-[11px] text-muted-foreground">{item.helper}</span>
          </div>
        ))}
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="flex flex-col shadow-none lg:col-span-8">
          <CardHeader className="border-b px-5 py-3.5">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <Code2 className="size-4 text-emerald-600 dark:text-emerald-400" />
              Contribution activity
            </CardTitle>
            <CardDescription className="text-xs">
              Coding frequency and streak metrics over the past 12 months
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-1 flex-col justify-center gap-6 p-5">
            <ContributionGraph />
            <ContributionStreak isLoadingInsights={isLoadingInsights} insights={insights} />
          </CardContent>
        </Card>

        <Card className="flex flex-col overflow-hidden shadow-none lg:col-span-4">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b px-5 py-3.5">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <FolderGit2 className="size-4 text-emerald-600 dark:text-emerald-400" />
              Recent repositories
            </CardTitle>
            <Link
              href="/repositories"
              className="text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              View all
            </Link>
          </CardHeader>

          <CardContent className="flex-1 p-0">
            {isLoadingRecentRepos ? (
              <div className="divide-y">
                {Array.from({ length: 4 }).map((_, idx) => (
                  <div key={idx} className="space-y-2 px-5 py-3.5">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                ))}
              </div>
            ) : isErrorRecentRepos ? (
              <div className="flex min-h-[200px] flex-col items-center justify-center gap-2 px-6 text-center">
                <AlertCircle className="size-5 text-destructive" />
                <p className="text-sm font-medium text-destructive">Failed to load repositories</p>
                <p className="text-xs text-muted-foreground">Refresh the page to try again.</p>
              </div>
            ) : recentRepos?.length ? (
              <div className="divide-y">
                {recentRepos.map((repo) => (
                  <Link
                    key={repo.id}
                    href={repo.html_url as unknown as UrlObject}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex flex-col gap-1 px-5 py-3 transition-colors hover:bg-muted/40"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground transition-colors group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                        {repo.name}
                      </span>
                      <ArrowUpRight className="size-3.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                    </div>

                    {repo.description ? (
                      <p className="line-clamp-1 text-xs text-muted-foreground">{repo.description}</p>
                    ) : null}

                    <div className="flex items-center gap-x-3 pt-0.5 text-[11px] text-muted-foreground">
                      {repo.language ? (
                        <span className="font-medium text-foreground/80">{repo.language}</span>
                      ) : null}

                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Star className="size-3" />
                        {repo.stargazers_count}
                      </span>

                      {repo.updated_at ? (
                        <span className="ml-auto inline-flex items-center gap-1 whitespace-nowrap">
                          <Clock className="size-3" />
                          {formatDistanceToNowStrict(new Date(repo.updated_at), {
                            addSuffix: true,
                          })}
                        </span>
                      ) : null}
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="flex min-h-[200px] flex-col items-center justify-center gap-3 px-6 text-center">
                <FolderGit2 className="size-6 text-muted-foreground/60" />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-foreground">No repositories yet</p>
                  <p className="text-xs text-muted-foreground">
                    Connect a GitHub repository to start automated PR reviews.
                  </p>
                </div>
                <Button asChild size="sm" variant="outline">
                  <Link href="/repositories">Connect repository</Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Monthly Activity Chart */}
      <Card className="shadow-none">
        <CardHeader className="border-b px-5 py-3.5">
          <CardTitle className="text-sm font-semibold">Activity overview</CardTitle>
          <CardDescription className="text-xs">
            Monthly breakdown of commits, pull requests, and AI reviews over the last 6 months
          </CardDescription>
        </CardHeader>

        <CardContent className="p-5">
          {isLoadingMonthlyActivity ? (
            <Skeleton className="h-60 w-full rounded-lg" />
          ) : isErrorMonthlyActivity ? (
            <div className="flex h-60 flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-destructive/40 bg-destructive/5 text-center">
              <AlertCircle className="size-5 text-destructive" />
              <p className="text-sm font-medium text-destructive">Unable to load monthly activity</p>
            </div>
          ) : !monthlyActivity?.length ? (
            <div className="flex h-60 items-center justify-center rounded-lg border border-dashed bg-muted/30 text-sm text-muted-foreground">
              No monthly activity recorded yet.
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyActivity} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                    dy={8}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "var(--muted-foreground)", fontSize: 12 }}
                    width={36}
                  />
                  <Tooltip
                    cursor={{ fill: "var(--muted)", opacity: 0.45 }}
                    contentStyle={{
                      backgroundColor: "var(--popover)",
                      borderColor: "var(--border)",
                      borderRadius: "var(--radius)",
                      fontSize: "12px",
                    }}
                    labelStyle={{ color: "var(--foreground)", fontWeight: 600, marginBottom: "4px" }}
                    itemStyle={{ color: "var(--foreground)" }}
                  />
                  <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
                  <Bar dataKey="commits" name="Commits" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={24} />
                  <Bar dataKey="prs" name="Pull requests" fill="var(--chart-2)" radius={[4, 4, 0, 0]} maxBarSize={24} />
                  <Bar dataKey="reviews" name="AI reviews" fill="var(--chart-3)" radius={[4, 4, 0, 0]} maxBarSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
