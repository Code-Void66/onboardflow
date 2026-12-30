"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, ExternalLink, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { updateWorkspaceSettingsAction, togglePlanAction } from "@/app/dashboard/settings/actions";

type Workspace = {
  id: string;
  name: string;
  slug: string;
  brandColor: string | null;
  logoUrl: string | null;
  plan: "FREE" | "PRO";
  lemonSqueezyCustomerId: string | null;
};

const PRESET_COLORS = ["#4F46E5", "#0EA5E9", "#10B981", "#F59E0B", "#EF4444", "#111827"];

export function SettingsForm({
  workspace,
  clientCount,
  checkoutUrl,
  canSimulatePlan,
  defaultTab = "branding",
}: {
  workspace: Workspace;
  clientCount: number;
  checkoutUrl: string | null;
  canSimulatePlan: boolean;
  defaultTab?: "branding" | "billing";
}) {
  const router = useRouter();
  const [name, setName] = useState(workspace.name);
  const [brandColor, setBrandColor] = useState(workspace.brandColor ?? "#4F46E5");
  const [logoUrl, setLogoUrl] = useState(workspace.logoUrl ?? "");
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);

  const isPro = workspace.plan === "PRO";
  const limitLabel = isPro ? "Unlimited" : "1";
  const usageLabel = `${clientCount} / ${limitLabel}`;

  async function onSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    const res = await updateWorkspaceSettingsAction({
      name,
      brandColor: isPro ? brandColor : undefined,
      logoUrl: isPro ? logoUrl : undefined,
    });
    setSaving(false);
    if (!res.ok) {
      toast.error("Could not save settings", { description: res.error });
      return;
    }
    toast.success("Settings saved");
    router.refresh();
  }

  async function onTogglePlan() {
    setToggling(true);
    const res = await togglePlanAction();
    setToggling(false);
    if (!res.ok) {
      toast.error("Could not change plan", { description: res.error });
      return;
    }
    toast.success(res.plan === "PRO" ? "Upgraded to Pro (simulated)" : "Downgraded to Free (simulated)");
    router.refresh();
  }

  const previewColor = isPro ? (brandColor || "#4F46E5") : "#0f172a";
  const previewLogo = isPro ? logoUrl : "";

  return (
    <Tabs defaultValue={defaultTab} className="space-y-4">
      <TabsList>
        <TabsTrigger value="branding">Workspace & Branding</TabsTrigger>
        <TabsTrigger value="billing">Billing & Plan</TabsTrigger>
      </TabsList>

      <TabsContent value="branding">
        <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <Card>
            <CardHeader>
              <CardTitle>Workspace & branding</CardTitle>
              <CardDescription>
                Customize how your agency appears on the client portal.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={onSave} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="workspaceName">Workspace name</Label>
                  <Input
                    id="workspaceName"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    maxLength={80}
                  />
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <Label htmlFor="brandColor">Brand color</Label>
                    {!isPro && (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Lock className="size-3" /> Pro only
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <input
                      id="brandColor"
                      type="color"
                      value={brandColor}
                      onChange={(e) => setBrandColor(e.target.value)}
                      disabled={!isPro}
                      className="h-10 w-14 cursor-pointer rounded border bg-transparent p-1 disabled:cursor-not-allowed disabled:opacity-50"
                      aria-label="Brand color picker"
                    />
                    <Input
                      value={brandColor}
                      onChange={(e) => setBrandColor(e.target.value)}
                      disabled={!isPro}
                      placeholder="#4F46E5"
                      className="max-w-[160px]"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {PRESET_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        disabled={!isPro}
                        onClick={() => setBrandColor(color)}
                        className="size-7 rounded-full border-2 border-white ring-1 ring-slate-200 disabled:cursor-not-allowed disabled:opacity-50"
                        style={{ backgroundColor: color }}
                        aria-label={`Set brand color ${color}`}
                        title={color}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <Label htmlFor="logoUrl">Logo URL</Label>
                    {!isPro && (
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                        <Lock className="size-3" /> Pro only
                      </span>
                    )}
                  </div>
                  <Input
                    id="logoUrl"
                    type="url"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    disabled={!isPro}
                    placeholder="https://example.com/logo.png"
                  />
                  <p className="text-xs text-muted-foreground">
                    Use a hosted image URL (PNG/SVG/JPG).
                  </p>
                </div>

                {!isPro && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                    <p className="font-medium">Upgrade to Pro to unlock custom branding</p>
                    <p className="mt-1 text-amber-800">
                      Free workspaces use default OnboardFlow branding. Pro unlocks your logo and brand color on client portals.
                    </p>
                  </div>
                )}

                <Button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save settings"}
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Portal header preview</CardTitle>
              <CardDescription>How your client portal header will look.</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-hidden rounded-xl border bg-slate-50">
                <div className="h-2 w-full" style={{ backgroundColor: previewColor }} />
                <div className="space-y-4 p-5">
                  <div className="flex items-center gap-3">
                    {previewLogo ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={previewLogo}
                        alt="Logo preview"
                        className="h-10 w-10 rounded-md border bg-white object-contain"
                      />
                    ) : (
                      <div
                        className="flex h-10 w-10 items-center justify-center rounded-md text-sm font-bold text-white"
                        style={{ backgroundColor: previewColor }}
                      >
                        {(name || "W").charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="text-sm font-medium text-slate-600">{name || "Your workspace"}</p>
                      <p className="text-xs text-slate-400">Client onboarding portal</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Acme Co</p>
                    <p className="text-lg font-semibold text-slate-900">Website Launch Onboarding</p>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200">
                    <div className="h-2 w-1/3 rounded-full" style={{ backgroundColor: previewColor }} />
                  </div>
                  {!isPro && (
                    <p className="text-xs text-slate-500">Default OnboardFlow branding (Free plan)</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      <TabsContent value="billing">
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Current plan</CardTitle>
              <CardDescription>Manage your OnboardFlow subscription.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Badge variant={isPro ? "default" : "secondary"} className="text-sm">
                  {isPro ? "PRO" : "FREE"}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  {isPro ? "$29/month" : "$0/month"}
                </span>
              </div>

              <div className="rounded-lg border p-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Active client usage</span>
                  <span className="font-medium">{usageLabel}</span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  {isPro
                    ? "Pro includes unlimited clients and custom branding."
                    : "Free includes 1 active client and default OnboardFlow branding."}
                </p>
              </div>

              <div className="space-y-3">
                {checkoutUrl && !isPro && (
                  <Button asChild className="w-full">
                    <a href={checkoutUrl} target="_blank" rel="noreferrer noopener">
                      <Sparkles className="size-4" />
                      Upgrade via Lemon Squeezy
                      <ExternalLink className="size-4" />
                    </a>
                  </Button>
                )}
                {checkoutUrl && isPro && (
                  <p className="text-xs text-muted-foreground">
                    Billing is managed via Lemon Squeezy. Checkout link:{" "}
                    <a href={checkoutUrl} target="_blank" rel="noreferrer noopener" className="underline underline-offset-4">
                      open
                    </a>
                  </p>
                )}
                {!checkoutUrl && (
                  <p className="text-xs text-muted-foreground">
                    Set <code className="rounded bg-muted px-1 py-0.5">NEXT_PUBLIC_LEMONSQUEEZY_CHECKOUT_URL</code> to show the live checkout button.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Demo billing controls</CardTitle>
              <CardDescription>
                Simulate a plan change without a live Lemon Squeezy store.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                This toggles the workspace plan in the database so you can demo Free vs Pro limits and branding.
              </p>
              <Button
                type="button"
                variant={isPro ? "outline" : "default"}
                onClick={onTogglePlan}
                disabled={!canSimulatePlan || toggling}
              >
                {toggling
                  ? "Updating..."
                  : isPro
                    ? "Simulate downgrade to Free"
                    : "Simulate Pro upgrade"}
              </Button>
              {!canSimulatePlan && (
                <p className="text-xs text-muted-foreground">
                  Simulation is disabled in production unless <code className="rounded bg-muted px-1 py-0.5">DEV_MODE=true</code>.
                </p>
              )}
              {canSimulatePlan && (
                <p className="text-xs text-muted-foreground">
                  Enabled because {process.env.NODE_ENV !== "production" ? "the app is not in production mode" : "DEV_MODE is enabled"}.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </TabsContent>
    </Tabs>
  );
}
