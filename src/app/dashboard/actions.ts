"use server";

import { revalidatePath } from "next/cache";
import { randomBytes } from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getCurrentUserWorkspace } from "@/lib/workspace";
import { getTemplateItems, type TemplateKey } from "@/lib/templates";

const createClientProjectSchema = z.object({
  clientName: z.string().min(1, "Client name is required").max(120),
  clientEmail: z.string().email("Valid client email is required"),
  companyName: z.string().max(120).optional().or(z.literal("")),
  projectTitle: z.string().min(1, "Project title is required").max(160),
  template: z.enum(["website-launch", "brand-identity", "blank"]),
});

export type ActionResult = { ok: true } | { ok: false; error: string };

function err(message: string): ActionResult {
  return { ok: false, error: message };
}

export async function createClientAndProjectAction(
  input: z.infer<typeof createClientProjectSchema>
): Promise<ActionResult & { projectId?: string }> {
  const parsed = createClientProjectSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  const { workspace } = await getCurrentUserWorkspace();
  const { clientName, clientEmail, companyName, projectTitle, template } = parsed.data;

  // Free tier limit: max 1 active client.
  if (workspace.plan === "FREE") {
    const clientCount = await prisma.client.count({
      where: { workspaceId: workspace.id },
    });
    if (clientCount >= 1) {
      return err(
        "Free plan is limited to 1 client. Upgrade to Pro to add unlimited clients."
      );
    }
  }

  const magicToken = randomBytes(24).toString("hex");
  const items = getTemplateItems(template as TemplateKey);

  const project = await prisma.$transaction(async (tx) => {
    const client = await tx.client.create({
      data: {
        workspaceId: workspace.id, // scoped to current workspace
        name: clientName.trim(),
        email: clientEmail.trim().toLowerCase(),
        company: companyName?.trim() || null,
      },
    });

    const createdProject = await tx.project.create({
      data: {
        workspaceId: workspace.id, // scoped to current workspace
        clientId: client.id,
        title: projectTitle.trim(),
        magicToken,
        status: "ONBOARDING",
        items: {
          create: items.map((item, index) => ({
            title: item.title,
            description: item.description,
            type: item.type,
            status: "PENDING",
            order: index + 1,
          })),
        },
      },
    });

    return createdProject;
  });

  revalidatePath("/dashboard");
  return { ok: true, projectId: project.id };
}

const updateProjectStatusSchema = z.object({
  projectId: z.string().min(1),
  status: z.enum(["ONBOARDING", "IN_REVIEW", "COMPLETED"]),
});

export async function updateProjectStatusAction(
  input: z.infer<typeof updateProjectStatusSchema>
): Promise<ActionResult> {
  const parsed = updateProjectStatusSchema.safeParse(input);
  if (!parsed.success) return err("Invalid input.");

  const { workspace } = await getCurrentUserWorkspace();
  const project = await prisma.project.findFirst({
    where: { id: parsed.data.projectId, workspaceId: workspace.id },
    select: { id: true },
  });
  if (!project) return err("Project not found.");

  await prisma.project.update({
    where: { id: project.id },
    data: { status: parsed.data.status },
  });

  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/projects/${project.id}`);
  return { ok: true };
}

const addItemSchema = z.object({
  projectId: z.string().min(1),
  title: z.string().min(1, "Title is required").max(160),
  description: z.string().max(1000).optional().or(z.literal("")),
  type: z.enum(["FILE_UPLOAD", "APPROVAL", "INFO_INPUT"]),
});

export async function addChecklistItemAction(
  input: z.infer<typeof addItemSchema>
): Promise<ActionResult> {
  const parsed = addItemSchema.safeParse(input);
  if (!parsed.success) return err(parsed.error.issues[0]?.message ?? "Invalid input.");

  const { workspace } = await getCurrentUserWorkspace();
  const project = await prisma.project.findFirst({
    where: { id: parsed.data.projectId, workspaceId: workspace.id },
    select: { id: true },
  });
  if (!project) return err("Project not found.");

  const max = await prisma.checklistItem.aggregate({
    where: { projectId: project.id },
    _max: { order: true },
  });

  await prisma.checklistItem.create({
    data: {
      projectId: project.id,
      title: parsed.data.title.trim(),
      description: parsed.data.description?.trim() || null,
      type: parsed.data.type,
      status: "PENDING",
      order: (max._max.order ?? 0) + 1,
    },
  });

  revalidatePath(`/dashboard/projects/${project.id}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

const deleteItemSchema = z.object({
  projectId: z.string().min(1),
  itemId: z.string().min(1),
});

export async function deleteChecklistItemAction(
  input: z.infer<typeof deleteItemSchema>
): Promise<ActionResult> {
  const parsed = deleteItemSchema.safeParse(input);
  if (!parsed.success) return err("Invalid input.");

  const { workspace } = await getCurrentUserWorkspace();
  const project = await prisma.project.findFirst({
    where: { id: parsed.data.projectId, workspaceId: workspace.id },
    select: { id: true },
  });
  if (!project) return err("Project not found.");

  const item = await prisma.checklistItem.findFirst({
    where: { id: parsed.data.itemId, projectId: project.id },
    select: { id: true },
  });
  if (!item) return err("Item not found.");

  await prisma.checklistItem.delete({ where: { id: item.id } });

  revalidatePath(`/dashboard/projects/${project.id}`);
  revalidatePath("/dashboard");
  return { ok: true };
}

const reorderItemSchema = z.object({
  projectId: z.string().min(1),
  itemId: z.string().min(1),
  direction: z.enum(["up", "down"]),
});

export async function reorderChecklistItemAction(
  input: z.infer<typeof reorderItemSchema>
): Promise<ActionResult> {
  const parsed = reorderItemSchema.safeParse(input);
  if (!parsed.success) return err("Invalid input.");

  const { workspace } = await getCurrentUserWorkspace();
  const project = await prisma.project.findFirst({
    where: { id: parsed.data.projectId, workspaceId: workspace.id },
    select: { id: true },
  });
  if (!project) return err("Project not found.");

  const items = await prisma.checklistItem.findMany({
    where: { projectId: project.id },
    orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    select: { id: true, order: true },
  });

  const index = items.findIndex((i) => i.id === parsed.data.itemId);
  if (index === -1) return err("Item not found.");

  const swapIndex = parsed.data.direction === "up" ? index - 1 : index + 1;
  if (swapIndex < 0 || swapIndex >= items.length) return { ok: true };

  const a = items[index];
  const b = items[swapIndex];

  await prisma.$transaction([
    prisma.checklistItem.update({ where: { id: a.id }, data: { order: b.order } }),
    prisma.checklistItem.update({ where: { id: b.id }, data: { order: a.order } }),
  ]);

  revalidatePath(`/dashboard/projects/${project.id}`);
  return { ok: true };
}

const reviewItemSchema = z.object({
  projectId: z.string().min(1),
  itemId: z.string().min(1),
  status: z.enum(["APPROVED", "CHANGES_REQUESTED"]),
});

export async function reviewChecklistItemAction(
  input: z.infer<typeof reviewItemSchema>
): Promise<ActionResult> {
  const parsed = reviewItemSchema.safeParse(input);
  if (!parsed.success) return err("Invalid input.");

  const { workspace } = await getCurrentUserWorkspace();
  const project = await prisma.project.findFirst({
    where: { id: parsed.data.projectId, workspaceId: workspace.id },
    select: { id: true, status: true },
  });
  if (!project) return err("Project not found.");

  const item = await prisma.checklistItem.findFirst({
    where: { id: parsed.data.itemId, projectId: project.id },
    select: { id: true },
  });
  if (!item) return err("Item not found.");

  await prisma.$transaction(async (tx) => {
    await tx.checklistItem.update({
      where: { id: item.id },
      data: { status: parsed.data.status },
    });

    // Auto-update project status when all items are approved.
    const allItems = await tx.checklistItem.findMany({
      where: { projectId: project.id },
      select: { status: true },
    });

    const allApproved = allItems.length > 0 && allItems.every((i) => i.status === "APPROVED");
    const anySubmittedOrReview =
      allItems.some((i) => i.status === "SUBMITTED" || i.status === "CHANGES_REQUESTED") ||
      parsed.data.status === "CHANGES_REQUESTED";

    if (allApproved) {
      await tx.project.update({ where: { id: project.id }, data: { status: "COMPLETED" } });
    } else if (anySubmittedOrReview && project.status === "ONBOARDING") {
      await tx.project.update({ where: { id: project.id }, data: { status: "IN_REVIEW" } });
    } else if (parsed.data.status === "CHANGES_REQUESTED") {
      await tx.project.update({ where: { id: project.id }, data: { status: "IN_REVIEW" } });
    }
  });

  revalidatePath(`/dashboard/projects/${project.id}`);
  revalidatePath("/dashboard");
  return { ok: true };
}
