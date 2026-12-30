"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWorkspace } from "@/lib/workspace";

export type SettingsActionResult = { ok: true } | { ok: false; error: string };

const hexColor = z
  .string()
  .regex(/^#([0-9a-fA-F]{6})$/, "Use a valid hex color like #4F46E5")
  .or(z.literal(""));

const updateWorkspaceSchema = z.object({
  name: z.string().min(1, "Workspace name is required").max(80),
  brandColor: hexColor.optional().or(z.literal("")),
  logoUrl: z.string().url("Logo URL must be a valid URL").optional().or(z.literal("")),
});

export async function updateWorkspaceSettingsAction(input: {
  name: string;
  brandColor?: string;
  logoUrl?: string;
}): Promise<SettingsActionResult> {
  const parsed = updateWorkspaceSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const { workspace } = await getCurrentUserWorkspace();

  const nextName = parsed.data.name.trim();
  const wantsBranding =
    !!parsed.data.brandColor?.trim() || !!parsed.data.logoUrl?.trim();

  // Gate custom branding to PRO on the server.
  if (wantsBranding && workspace.plan !== "PRO") {
    return { ok: false, error: "Custom branding is available on the Pro plan." };
  }

  await prisma.workspace.update({
    where: { id: workspace.id }, // scoped to current workspace
    data: {
      name: nextName,
      brandColor:
        workspace.plan === "PRO" ? (parsed.data.brandColor?.trim() || null) : workspace.brandColor,
      logoUrl:
        workspace.plan === "PRO" ? (parsed.data.logoUrl?.trim() || null) : workspace.logoUrl,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/settings");
  return { ok: true };
}

export async function togglePlanAction(): Promise<SettingsActionResult & { plan?: "FREE" | "PRO" }> {
  const { workspace } = await getCurrentUserWorkspace();

  const devMode = process.env.DEV_MODE === "true";
  const allowed = process.env.NODE_ENV !== "production" || devMode;
  if (!allowed) {
    return { ok: false, error: "Plan simulation is disabled in production." };
  }

  const nextPlan = workspace.plan === "PRO" ? "FREE" : "PRO";

  await prisma.workspace.update({
    where: { id: workspace.id }, // scoped to current workspace
    data: { plan: nextPlan },
  });

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/settings");
  return { ok: true, plan: nextPlan };
}
