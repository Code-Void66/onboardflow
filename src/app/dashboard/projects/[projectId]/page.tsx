import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWorkspace } from "@/lib/workspace";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { CopyMagicLinkButton } from "@/components/dashboard/copy-magic-link-button";
import { ProjectStatusSelect } from "@/components/dashboard/project-status-select";
import { AddItemForm } from "@/components/dashboard/add-item-form";
import { ItemActions } from "@/components/dashboard/item-actions";

function statusBadgeVariant(status: string) {
  switch (status) {
    case "COMPLETED":
      return "default" as const;
    case "IN_REVIEW":
      return "secondary" as const;
    case "APPROVED":
      return "default" as const;
    case "SUBMITTED":
      return "secondary" as const;
    case "CHANGES_REQUESTED":
      return "destructive" as const;
    default:
      return "outline" as const;
  }
}

function formatStatus(status: string) {
  return status
    .toLowerCase()
    .split("_")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ");
}

function typeLabel(type: string) {
  switch (type) {
    case "FILE_UPLOAD":
      return "File / Link";
    case "INFO_INPUT":
      return "Info input";
    case "APPROVAL":
      return "Approval";
    default:
      return type;
  }
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const { projectId } = await params;
  const { workspace } = await getCurrentUserWorkspace();

  // Strict tenant scoping: project must belong to current workspace.
  const project = await prisma.project.findFirst({
    where: { id: projectId, workspaceId: workspace.id },
    include: {
      client: true,
      items: { orderBy: [{ order: "asc" }, { createdAt: "asc" }] },
    },
  });

  if (!project) {
    notFound();
  }

  const total = project.items.length;
  const approved = project.items.filter((i) => i.status === "APPROVED").length;
  const percent = total === 0 ? 0 : Math.round((approved / total) * 100);

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-10">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link href="/dashboard">
            <ArrowLeft className="size-4" />
            Back to dashboard
          </Link>
        </Button>
      </div>

      <header className="flex flex-col gap-4 border-b pb-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-semibold tracking-tight">{project.title}</h1>
            <Badge variant={statusBadgeVariant(project.status)}>{formatStatus(project.status)}</Badge>
          </div>
          <p className="text-sm text-muted-foreground">
            {project.client.name}
            {project.client.company ? ` · ${project.client.company}` : ""} · {project.client.email}
          </p>
          <p className="text-xs text-muted-foreground">Workspace: {workspace.name}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <ProjectStatusSelect projectId={project.id} currentStatus={project.status} />
          <CopyMagicLinkButton token={project.magicToken} label="Copy magic link" />
          <Button asChild variant="outline" size="sm">
            <Link href={`/portal/${project.magicToken}`} target="_blank">
              <ExternalLink className="size-4" />
              Open portal
            </Link>
          </Button>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Progress</CardTitle>
            <CardDescription>
              {approved} of {total} checklist items approved.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={percent} />
            <p className="text-sm text-muted-foreground">{percent}% complete</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Project details</CardTitle>
            <CardDescription>Client and portal info.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Client</span>
              <span className="font-medium">{project.client.name}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Status</span>
              <span className="font-medium">{formatStatus(project.status)}</span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="text-muted-foreground">Items</span>
              <span className="font-medium">{total}</span>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-6 lg:grid-cols-[1.4fr_0.8fr]">
        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Checklist items</h2>
            <p className="text-sm text-muted-foreground">
              Review client submissions, approve items, or request changes.
            </p>
          </div>

          {project.items.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                No checklist items yet. Add one using the form.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {project.items.map((item, index) => (
                <Card key={item.id}>
                  <CardHeader className="gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <CardTitle className="text-base">
                          {index + 1}. {item.title}
                        </CardTitle>
                        <Badge variant={statusBadgeVariant(item.status)}>
                          {formatStatus(item.status)}
                        </Badge>
                        <Badge variant="outline">{typeLabel(item.type)}</Badge>
                      </div>
                      {item.description && (
                        <CardDescription>{item.description}</CardDescription>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2 rounded-md bg-muted/40 p-3 text-sm">
                      <p className="font-medium">Client submission</p>
                      {item.fileUrl ? (
                        <p className="break-all">
                          <span className="text-muted-foreground">Link/file: </span>
                          <a
                            href={item.fileUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="text-primary underline underline-offset-4"
                          >
                            {item.fileUrl}
                          </a>
                        </p>
                      ) : (
                        <p className="text-muted-foreground">No link/file submitted.</p>
                      )}
                      {item.clientNote ? (
                        <p>
                          <span className="text-muted-foreground">Note: </span>
                          <span className="whitespace-pre-wrap">{item.clientNote}</span>
                        </p>
                      ) : (
                        <p className="text-muted-foreground">No note submitted.</p>
                      )}
                    </div>

                    <ItemActions
                      projectId={project.id}
                      itemId={item.id}
                      status={item.status}
                      isFirst={index === 0}
                      isLast={index === project.items.length - 1}
                    />
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">Add checklist item</h2>
            <p className="text-sm text-muted-foreground">
              Add a custom task for this project.
            </p>
          </div>
          <AddItemForm projectId={project.id} />
        </div>
      </section>
    </main>
  );
}
