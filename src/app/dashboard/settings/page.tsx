import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCurrentUserWorkspace } from "@/lib/workspace";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SettingsForm } from "@/components/dashboard/settings-form";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const { workspace } = await getCurrentUserWorkspace();

  const clientCount = await prisma.client.count({
    where: { workspaceId: workspace.id }, // scoped
  });

  const checkoutBase = process.env.NEXT_PUBLIC_LEMONSQUEEZY_CHECKOUT_URL;
  const checkoutUrl = checkoutBase
    ? `${checkoutBase}${checkoutBase.includes("?") ? "&" : "?"}checkout[custom][workspace_id]=${encodeURIComponent(workspace.id)}`
    : null;

  const canSimulatePlan =
    process.env.NODE_ENV !== "production" || process.env.DEV_MODE === "true";

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-6 py-10">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="sm">
          <Link href="/dashboard">
            <ArrowLeft className="size-4" />
            Back to dashboard
          </Link>
        </Button>
      </div>

      <header className="space-y-2 border-b pb-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-semibold tracking-tight">Workspace settings</h1>
          <Badge variant={workspace.plan === "PRO" ? "default" : "secondary"}>
            {workspace.plan}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          Manage branding and billing for <span className="font-medium text-foreground">{workspace.name}</span>.
        </p>
      </header>

      <SettingsForm
        workspace={workspace}
        clientCount={clientCount}
        checkoutUrl={checkoutUrl}
        canSimulatePlan={canSimulatePlan}
        defaultTab={tab === "billing" ? "billing" : "branding"}
      />
    </main>
  );
}
