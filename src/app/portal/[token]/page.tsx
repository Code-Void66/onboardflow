import { notFound } from "next/navigation";
import { CheckCircle2, Circle, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { PortalItemCard } from "@/components/portal/portal-item-card";

function formatStatus(status: string) {
  return status
    .toLowerCase()
    .split("_")
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(" ");
}

function statusBadgeVariant(status: string) {
  switch (status) {
    case "COMPLETED":
    case "APPROVED":
      return "default" as const;
    case "IN_REVIEW":
    case "SUBMITTED":
      return "secondary" as const;
    case "CHANGES_REQUESTED":
      return "destructive" as const;
    default:
      return "outline" as const;
  }
}

export default async function PortalPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  // Strictly scoped by magic token. Only this project's data is loaded.
  const project = await prisma.project.findUnique({
    where: { magicToken: token },
    include: {
      client: {
        select: { name: true, company: true },
      },
      workspace: {
        select: { name: true, brandColor: true, logoUrl: true, plan: true },
      },
      items: {
        orderBy: { order: "asc" },
        select: {
          id: true,
          title: true,
          description: true,
          type: true,
          status: true,
          fileUrl: true,
          clientNote: true,
          order: true,
        },
      },
    },
  });

  if (!project) {
    notFound();
  }

  const totalCount = project.items.length;
  const approvedCount = project.items.filter((i) => i.status === "APPROVED").length;
  const percent = totalCount === 0 ? 0 : Math.round((approvedCount / totalCount) * 100);

  const isPro = project.workspace.plan === "PRO";
  const brandColor = isPro && project.workspace.brandColor ? project.workspace.brandColor : null;
  const logoUrl = isPro && project.workspace.logoUrl ? project.workspace.logoUrl : null;
  const accent = brandColor || "#0f172a";

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="h-2 w-full" style={{ backgroundColor: accent }} />
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-8 sm:px-6 sm:py-10">
        <header className="space-y-5 rounded-2xl border bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoUrl}
                    alt={`${project.workspace.name} logo`}
                    className="h-10 w-10 rounded-md object-contain border bg-white"
                  />
                ) : (
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-md text-sm font-bold text-white"
                    style={{ backgroundColor: accent }}
                  >
                    {project.workspace.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium text-slate-500">
                    {project.workspace.name}
                  </p>
                  <p className="text-xs text-slate-400">Client onboarding portal</p>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-sm text-slate-500">
                  {project.client.name}
                  {project.client.company ? ` · ${project.client.company}` : ""}
                </p>
                <h1 className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                  {project.title}
                </h1>
              </div>
            </div>

            <Badge variant={statusBadgeVariant(project.status)} className="w-fit">
              {formatStatus(project.status)}
            </Badge>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-700">Onboarding progress</span>
              <span className="text-slate-600">
                {approvedCount} / {totalCount} completed
              </span>
            </div>
            <Progress value={percent} className="h-2.5" />
            <p className="text-xs text-slate-500">{percent}% approved</p>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="size-3.5" /> Approved items count toward completion
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" /> You can update submissions if changes are requested
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Circle className="size-3.5" /> No password needed — this link is private
            </span>
          </div>
        </header>

        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Your checklist</h2>
            <p className="text-sm text-slate-500">
              Complete the items below. Your progress is saved automatically.
            </p>
          </div>

          {project.items.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-muted-foreground">
                No checklist items have been added yet. Please check back soon.
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {project.items.map((item, index) => (
                <PortalItemCard
                  key={item.id}
                  token={token}
                  index={index + 1}
                  item={item}
                  brandColor={accent}
                />
              ))}
            </div>
          )}
        </section>

        <footer className="pb-4 pt-2 text-center text-xs text-slate-400">
          Powered by <span className="font-medium text-slate-500">OnboardFlow</span>
        </footer>
      </main>
    </div>
  );
}
