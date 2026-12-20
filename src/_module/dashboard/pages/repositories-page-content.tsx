"use client";

import { useEffect, useRef, useState } from "react";
import { useRepositories } from "@/_module/repository/hooks/use-repositories";
import { formatDistanceToNowStrict } from "date-fns";
import {
  ExternalLink,
  Search,
  Star,
  GitFork,
  Globe,
  Lock,
  Archive,
  BookMarked,
  CheckCircle2,
  Clock,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RepositoriesListSkeleton } from "./skeleton/repositories-skeleton";
import { useConnectRepository } from "@/_module/repository/hooks/use-connect-repository";
import { cn } from "@/lib/utils";
import PageHeader from "@/components/custom/page-header";

const languageColors: Record<string, string> = {
  TypeScript: "bg-blue-500",
  JavaScript: "bg-amber-400",
  Python: "bg-emerald-500",
  Java: "bg-orange-500",
  "C++": "bg-pink-500",
  Ruby: "bg-red-500",
  Go: "bg-cyan-500",
  Rust: "bg-foreground",
  PHP: "bg-purple-500",
  HTML: "bg-orange-600",
  CSS: "bg-blue-400",
  Shell: "bg-emerald-400",
};

type RepoItem = {
  id: number;
  name: string;
  full_name: string;
  html_url: string;
  description?: string | null;
  visibility?: string;
  owner?: { login?: string } | null;
  topics?: string[];
  language?: string | null;
  stargazers_count: number;
  forks_count?: number;
  pushed_at?: string | null;
  updated_at?: string | null;
  isConnected?: boolean;
};

const filterOptions: { value: "all" | "connected" | "not_connected"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "connected", label: "Connected" },
  { value: "not_connected", label: "Not connected" },
];

export default function RepositoriesPageContent() {
  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } = useRepositories();
  const { mutate: connectRepoFn } = useConnectRepository();

  const observerTarget = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [localConnectingId, setLocalConnectingId] = useState<number | null>(null);
  const [filterConnect, setFilterConnect] = useState<"all" | "connected" | "not_connected">("all");

  const allRepositories: RepoItem[] = (data && data.pages.flatMap((page) => page as RepoItem[])) || [];

  const filteredRepositories = allRepositories.filter((repo) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      repo.name.toLowerCase().includes(query) || repo.full_name?.toLowerCase().includes(query);

    const matchesFilter =
      filterConnect === "all" ||
      (filterConnect === "connected" && repo.isConnected) ||
      (filterConnect === "not_connected" && !repo.isConnected);

    return matchesSearch && matchesFilter;
  });

  const handleConnect = (repo: RepoItem) => {
    setLocalConnectingId(repo.id);
    connectRepoFn(
      {
        owner: repo.owner?.login || repo.full_name.split("/")[0],
        repo: repo.name,
        githubId: repo.id,
      },
      {
        onSettled: () => setLocalConnectingId(null),
      },
    );
  };

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) observer.observe(currentTarget);

    return () => {
      if (currentTarget) observer.unobserve(currentTarget);
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (isLoading) {
    return (
      <div className="space-y-5">
        <PageHeader
          title="Repositories"
          description="Connect GitHub repositories for automated pull request reviews."
        />
        <RepositoriesListSkeleton />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-5">
        <PageHeader
          title="Repositories"
          description="Connect GitHub repositories for automated pull request reviews."
        />
        <div className="flex h-60 w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-destructive/40 bg-destructive/5 text-center">
          <AlertCircle className="size-6 text-destructive" />
          <p className="text-sm font-medium text-destructive">Failed to load repositories</p>
          <p className="text-xs text-muted-foreground">Refresh the page to try again.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Repositories"
        description="Connect GitHub repositories for automated pull request reviews."
      />

      {/* Flat Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="h-9 pl-9"
            placeholder="Search repositories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="inline-flex w-fit items-center rounded-lg border bg-muted/40 p-0.5">
          {filterOptions.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setFilterConnect(option.value)}
              className={cn(
                "rounded-md px-3 py-1 text-xs font-medium transition-colors",
                filterConnect === option.value
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Repository Grid */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredRepositories.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center rounded-xl border border-dashed bg-muted/20 px-6 py-12 text-center">
            <Archive className="mb-3 size-8 text-muted-foreground/50" />
            <h3 className="text-base font-semibold">No repositories found</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Try adjusting your search or filter criteria.
            </p>
          </div>
        ) : (
          filteredRepositories.map((repo) => {
            const isConnecting = localConnectingId === repo.id;
            const lastUpdate = repo.pushed_at || repo.updated_at;

            return (
              <Card
                key={repo.id}
                className={cn(
                  "group flex flex-col overflow-hidden shadow-none transition-colors hover:border-foreground/20",
                  repo.isConnected && "border-emerald-500/30 bg-emerald-500/[0.02]",
                )}
              >
                <CardHeader className="space-y-1.5 px-5 pt-4 pb-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <BookMarked
                          className={cn(
                            "size-4 shrink-0",
                            repo.isConnected ? "text-emerald-600 dark:text-emerald-400" : "text-muted-foreground",
                          )}
                        />
                        <CardTitle className="truncate text-sm font-semibold" title={repo.name}>
                          {repo.name}
                        </CardTitle>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        {repo.visibility === "private" ? (
                          <span className="inline-flex items-center gap-1">
                            <Lock className="size-3" /> Private
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            <Globe className="size-3" /> Public
                          </span>
                        )}
                        {repo.owner?.login ? (
                          <>
                            <span>·</span>
                            <span className="truncate">{repo.owner.login}</span>
                          </>
                        ) : null}
                      </div>
                    </div>

                    <a
                      href={repo.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${repo.name} on GitHub`}
                      className="shrink-0 text-muted-foreground transition-colors hover:text-foreground"
                    >
                      <ExternalLink className="size-4" />
                    </a>
                  </div>
                </CardHeader>

                <CardContent className="flex flex-1 flex-col gap-3 px-5 pt-1 pb-4">
                  <p className="line-clamp-2 min-h-10 text-xs leading-relaxed text-muted-foreground">
                    {repo.description || "No description provided."}
                  </p>

                  {repo.topics && repo.topics.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-1">
                      {repo.topics.slice(0, 2).map((topic) => (
                        <Badge
                          key={topic}
                          variant="secondary"
                          className="h-5 px-1.5 text-[10px] font-normal"
                        >
                          {topic}
                        </Badge>
                      ))}
                      {repo.topics.length > 2 ? (
                        <span className="px-1 text-[10px] text-muted-foreground tabular-nums">
                          +{repo.topics.length - 2}
                        </span>
                      ) : null}
                    </div>
                  ) : null}

                  <div className="mt-auto flex items-center gap-3.5 text-xs text-muted-foreground">
                    {repo.language ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-foreground/80">
                        <span
                          className={cn(
                            "size-2 rounded-full",
                            languageColors[repo.language] || "bg-muted-foreground/50",
                          )}
                        />
                        {repo.language}
                      </span>
                    ) : null}
                    <span className="inline-flex items-center gap-1 tabular-nums" title="Stars">
                      <Star className="size-3" />
                      {repo.stargazers_count}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums" title="Forks">
                      <GitFork className="size-3" />
                      {repo.forks_count || 0}
                    </span>
                  </div>
                </CardContent>

                <CardFooter className="mt-auto flex items-center justify-between gap-3 border-t bg-muted/20 px-5 py-3">
                  <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-muted-foreground">
                    <Clock className="size-3 shrink-0" />
                    {lastUpdate
                      ? `${formatDistanceToNowStrict(new Date(lastUpdate), { addSuffix: true })}`
                      : "Unknown"}
                  </span>

                  <Button
                    variant={repo.isConnected ? "outline" : "default"}
                    size="sm"
                    className={cn(
                      "h-7 min-w-24 px-3 text-xs",
                      repo.isConnected &&
                        "border-emerald-500/40 text-emerald-700 hover:bg-emerald-500/10 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-400",
                    )}
                    disabled={isConnecting || repo.isConnected}
                    onClick={() => handleConnect(repo)}
                  >
                    {isConnecting ? (
                      <>
                        <Loader2 className="mr-1.5 size-3 animate-spin" />
                        Connecting
                      </>
                    ) : repo.isConnected ? (
                      <>
                        <CheckCircle2 className="mr-1.5 size-3.5" />
                        Connected
                      </>
                    ) : (
                      "Connect"
                    )}
                  </Button>
                </CardFooter>
              </Card>
            );
          })
        )}
      </div>

      <div ref={observerTarget} className="flex justify-center py-6">
        {isFetchingNextPage ? <Loader2 className="size-5 animate-spin text-muted-foreground" /> : null}
        {!hasNextPage && allRepositories.length > 0 ? (
          <p className="text-xs text-muted-foreground">All {allRepositories.length} repositories loaded</p>
        ) : null}
      </div>
    </div>
  );
}
