import Link from "next/link";
import { FolderKanban, Users, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWorkspace } from "@/lib/workspace";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { SignOutButton } from "@/components/sign-out-button";
import { CreateProjectDialog } from "@/components/dashboard/create-project-dialog";
import { CopyMagicLinkButton } from "@/components/dashboard/copy-magic-link-button";
import { PlanBadge } from "@/components/dashboard/plan-badge";

function statusBadgeVariant(status: string) {
  switch (status) {
    case "COMPLETED":
      return "default" as const;
    case "IN_REVIEW":
      return "secondary" as const;
    default:
      return "outline" as const;
  }
}

function statusLabel(status: string) {
  switch (status) {
    case "ONBOARDING":
      return "Onboarding";
    case "IN_REVIEW":
      return "In review";
    case "COMPLETED":
      return "Completed";
    default:
      return status;
  }
}

export default async function DashboardPage() {
  const { workspace, userEmail } = await getCurrentUserWorkspace();

  // All queries scoped to workspace.id (multi-tenant safety).
  const [clientCount, activeProjectCount, pendingReviewCount, projects] = await Promise.all([
    prisma.client.count({ where: { workspaceId: workspace.id } }),
    prisma.project.count({
      where: { workspaceId: workspace.id, status: { in: ["ONBOARDING", "IN_REVIEW"] } },
    }),
    prisma.checklistItem.count({
      where: {
        project: { workspaceId: workspace.id },
        status: "SUBMITTED",
      },
    }),
    prisma.project.findMany({
      where: { workspaceId: workspace.id },
      include: {
        client: { select: { id: true, name: true, company: true, email: true } },
        items: { select: { id: true, status: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const planLabel = workspace.plan === "PRO" ? "PRO" : "FREE";
  const clientLimitLabel = workspace.plan === "PRO" ? "Unlimited" : "1 / 1 on Free";
  const atClientLimit = workspace.plan === "FREE" && clientCount >= 1;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-10">
      <header className="flex flex-col gap-4 border-b pb-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">OnboardFlow</p>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight">{workspace.name}</h1>
            <PlanBadge plan={workspace.plan} clientCount={clientCount} />
          </div>
          <p className="text-sm text-muted-foreground">Signed in as {userEmail}</p>
        </div>
        <div className="flex items-center gap-3">
          <CreateProjectDialog disabled={atClientLimit} />
          <SignOutButton />
        </div>
      </header>

      {atClientLimit && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          Free plan limit reached ({clientLimitLabel}). Upgrade to Pro to add unlimited clients.
        </div>
      )}

      <section className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total clients</CardTitle>
            <Users className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{clientCount}</div>
            <p className="text-xs text-muted-foreground">
              {workspace.plan === "FREE" ? "Free plan: max 1 client" : "Unlimited on Pro"}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active projects</CardTitle>
            <FolderKanban className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeProjectCount}</div>
            <p className="text-xs text-muted-foreground">Onboarding or in review</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending reviews</CardTitle>
            <Clock className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingReviewCount}</div>
            <p className="text-xs text-muted-foreground">Checklist items awaiting your review</p>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Clients & projects</h2>
            <p className="text-sm text-muted-foreground">
              Track onboarding progress and share magic links.
            </p>
          </div>
        </div>

        {projects.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center gap-3 py-12 text-center">
              <div className="rounded-full bg-muted p-3">
                <FolderKanban className="size-5 text-muted-foreground" />
              </div>
              <div className="space-y-1">
                <p className="font-medium">No projects yet</p>
                <p className="text-sm text-muted-foreground">
                  Create your first client and onboarding project to get a shareable magic link.
                </p>
              </div>
              <CreateProjectDialog disabled={atClientLimit} />
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {projects.map((project) => {
              const total = project.items.length;
              const done = project.items.filter(
                (i) => i.status === "APPROVED" || i.status === "SUBMITTED"
              ).length;
              const approved = project.items.filter((i) => i.status === "APPROVED").length;
              const percent = total === 0 ? 0 : Math.round((approved / total) * 100);

              return (
                <Card key={project.id}>
                  <CardHeader className="gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <CardTitle className="text-lg">{project.title}</CardTitle>
                        <Badge variant={statusBadgeVariant(project.status)}>
                          {statusLabel(project.status)}
                        </Badge>
                      </div>
                      <CardDescription>
                        {project.client.name}
                        {project.client.company ? ` · ${project.client.company}` : ""} ·{" "}
                        {project.client.email}
                      </CardDescription>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <CopyMagicLinkButton token={project.magicToken} />
                      <Button asChild size="sm">
                        <Link href={`/dashboard/projects/${project.id}`}>Open project</Link>
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        Checklist progress ({approved}/{total} approved)
                      </span>
                      <span className="font-medium">{percent}%</span>
                    </div>
                    <Progress value={percent} />
                    <p className="text-xs text-muted-foreground">
                      {done} of {total} items submitted or approved.
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
