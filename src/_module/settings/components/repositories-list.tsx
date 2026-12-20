"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getConnectedRepos, disconnectRepository, disconnectAllRepository } from "../server/actions";
import { toast } from "sonner";
import { ExternalLink, Trash2, AlertTriangle } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";

export default function RepositoryList() {
  const queryClient = useQueryClient();
  const [disconnectedAllOpen, setDisconnectedAllOpen] = useState(false);

  const { data: repositories, isLoading } = useQuery({
    queryKey: ["connected-repos"],
    queryFn: async () => await getConnectedRepos(),
    staleTime: 1000 * 60 * 2,
    refetchOnWindowFocus: false,
  });

  const disconnectMutation = useMutation({
    mutationFn: async (repoId: string) => await disconnectRepository(repoId),
    onSuccess: (result) => {
      if (result?.success) {
        queryClient.invalidateQueries({ queryKey: ["connected-repos"] });
        queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
        toast.success("Repository disconnected successfully");
      } else {
        toast.error(result?.error || "Failed to disconnect repository");
      }
    },
  });

  const disconnectAllMutation = useMutation({
    mutationFn: async () => await disconnectAllRepository(),
    onSuccess: (result) => {
      if (result?.success) {
        queryClient.invalidateQueries({ queryKey: ["connected-repos"] });
        queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
        toast.success(`Disconnected ${result.count} repositories`);
        setDisconnectedAllOpen(false);
      } else {
        toast.error(result?.error || "Failed to disconnect repositories");
      }
    },
  });

  if (isLoading) {
    return (
      <Card className="shadow-none">
        <CardHeader className="border-b px-6 py-4">
          <CardTitle className="text-sm font-semibold">Active integrations</CardTitle>
          <CardDescription className="text-xs">Manage your connected GitHub repositories</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 p-6">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden shadow-none">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 border-b px-6 py-4">
        <div>
          <CardTitle className="text-sm font-semibold">Active integrations</CardTitle>
          <CardDescription className="text-xs">
            {repositories?.length
              ? `${repositories.length} connected ${repositories.length === 1 ? "repository" : "repositories"}`
              : "No repositories connected"}
          </CardDescription>
        </div>

        {repositories && repositories.length > 0 ? (
          <AlertDialog open={disconnectedAllOpen} onOpenChange={setDisconnectedAllOpen}>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-8 border-destructive/30 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
              >
                <Trash2 className="mr-1.5 size-3.5" />
                Disconnect all
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle className="flex items-center gap-2">
                  <AlertTriangle className="size-4 text-destructive" />
                  Disconnect all repositories?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  This will disconnect all {repositories.length} repositories and delete associated AI reviews. This
                  action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  disabled={disconnectAllMutation.isPending}
                  onClick={() => disconnectAllMutation.mutate()}
                >
                  {disconnectAllMutation.isPending ? "Disconnecting..." : "Disconnect all"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ) : null}
      </CardHeader>

      <CardContent className="p-0">
        {!repositories || repositories.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm font-medium text-foreground">No repositories connected yet</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Connect a repository from the Repositories page to enable automatic reviews.
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {repositories.map((repo) => (
              <div
                key={repo.id}
                className="flex items-center justify-between gap-4 px-6 py-3.5 transition-colors hover:bg-muted/30"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate text-sm font-medium text-foreground">{repo.fullName}</span>
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${repo.fullName} on GitHub`}
                    className="shrink-0 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <ExternalLink className="size-3.5" />
                  </a>
                </div>

                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      className="size-8 shrink-0 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                      size="icon"
                      variant="ghost"
                      aria-label={`Disconnect ${repo.fullName}`}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Disconnect repository?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will disconnect <strong>{repo.fullName}</strong> and delete all associated AI reviews. This
                        action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => disconnectMutation.mutate(repo.id)}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        disabled={disconnectMutation.isPending}
                      >
                        {disconnectMutation.isPending ? "Disconnecting..." : "Disconnect"}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
