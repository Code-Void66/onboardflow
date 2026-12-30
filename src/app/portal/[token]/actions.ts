"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";

export type PortalActionResult = { ok: true } | { ok: false; error: string };

function err(error: string): PortalActionResult {
  return { ok: false, error };
}

async function getProjectByToken(token: any) {
  // Strictly scope by magic token.
  return prisma.project.findUnique({
    where: { magicToken: token },
    select: { id: true, status: true, magicToken: true },
  });
}

async function getScopedItem(token: any, itemId: any) {
  const project = await getProjectByToken(token);
  if (!project || project.magicToken !== token) {
    return { error: "Invalid or expired link." as const };
  }

  const item = await prisma.checklistItem.findFirst({
    where: { id: itemId, projectId: project.id }, // scoped to token's project
    select: { id: true, projectId: true, type: true },
  });

  if (!item) {
    return { error: "Item not found." as const };
  }

  return { project, item };
}

function revalidatePortal(token: string, projectId: string) {
  revalidatePath(`/portal/${token}`);
  revalidatePath(`/dashboard/projects/${projectId}`);
  revalidatePath("/dashboard");
}

async function nextProjectStatus(
  projectId: string,
  db: Pick<typeof prisma, "checklistItem"> = prisma
) {
  const items = await db.checklistItem.findMany({
    where: { projectId },
    select: { status: true },
  });
  const total = items.length;
  const approved = items.filter((i) => i.status === "APPROVED").length;
  const hasSubmittedOrChanges = items.some(
    (i) => i.status === "SUBMITTED" || i.status === "CHANGES_REQUESTED"
  );
  if (total > 0 && approved === total) return "COMPLETED" as const;
  if (hasSubmittedOrChanges) return "IN_REVIEW" as const;
  return "ONBOARDING" as const;
}

const fileUploadSchema = z.object({
  token: z.string().min(1),
  itemId: z.string().min(1),
  fileUrl: z.string().url("Please enter a valid URL (https://...)"),
  clientNote: z.string().max(2000).optional().or(z.literal("")),
});

export async function submitFileUploadAction(input: {
  token: string;
  itemId: string;
  fileUrl: string;
  clientNote?: string;
}): Promise<PortalActionResult> {
  const parsed = fileUploadSchema.safeParse(input);
  if (!parsed.success) {
    return err(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  const token = String(parsed.data.token ?? "");
  const itemId = String(parsed.data.itemId ?? "");
  const fileUrl = String(parsed.data.fileUrl ?? "");
  const clientNote = parsed.data.clientNote;

  const scoped = await getScopedItem(token, itemId);
  if ("error" in scoped) return err(scoped.error as string);
  if (scoped.item.type !== "FILE_UPLOAD") {
    return err("This item does not accept a file/link submission.");
  }

  await prisma.$transaction(async (tx) => {
    await tx.checklistItem.update({
      where: { id: scoped.item.id },
      data: {
        fileUrl: fileUrl.trim(),
        clientNote: clientNote?.trim() || null,
        status: "SUBMITTED",
      },
    });
    const status = await nextProjectStatus(scoped.project.id, tx);
    await tx.project.update({ where: { id: scoped.project.id }, data: { status } });
  });

  revalidatePortal(token, scoped.project.id);
  return { ok: true };
}

const infoInputSchema = z.object({
  token: z.string().min(1),
  itemId: z.string().min(1),
  clientNote: z.string().min(1, "Please enter a response.").max(5000),
});

export async function submitInfoInputAction(input: {
  token: string;
  itemId: string;
  clientNote: string;
}): Promise<PortalActionResult> {
  const parsed = infoInputSchema.safeParse(input);
  if (!parsed.success) {
    return err(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  const token = String(parsed.data.token ?? "");
  const itemId = String(parsed.data.itemId ?? "");
  const clientNote = String(parsed.data.clientNote ?? "");

  const scoped = await getScopedItem(token, itemId);
  if ("error" in scoped) return err(scoped.error as string);
  if (scoped.item.type !== "INFO_INPUT") {
    return err("This item does not accept a text submission.");
  }

  await prisma.$transaction(async (tx) => {
    await tx.checklistItem.update({
      where: { id: scoped.item.id },
      data: {
        clientNote: clientNote.trim(),
        status: "SUBMITTED",
      },
    });
    const status = await nextProjectStatus(scoped.project.id, tx);
    await tx.project.update({ where: { id: scoped.project.id }, data: { status } });
  });

  revalidatePortal(token, scoped.project.id);
  return { ok: true };
}

const approvalSchema = z.object({
  token: z.string().min(1),
  itemId: z.string().min(1),
  decision: z.enum(["APPROVED", "CHANGES_REQUESTED"]),
  comment: z.string().max(2000).optional().or(z.literal("")),
});

export async function submitApprovalAction(input: {
  token: string;
  itemId: string;
  decision: "APPROVED" | "CHANGES_REQUESTED";
  comment?: string;
}): Promise<PortalActionResult> {
  const parsed = approvalSchema.safeParse(input);
  if (!parsed.success) {
    return err(parsed.error.issues[0]?.message ?? "Invalid input.");
  }

  const token = String(parsed.data.token ?? "");
  const itemId = String(parsed.data.itemId ?? "");
  const decision = parsed.data.decision;
  const comment = parsed.data.comment;

  if (decision === "CHANGES_REQUESTED" && !comment?.trim()) {
    return err("Please add a comment explaining what needs to change.");
  }

  const scoped = await getScopedItem(token, itemId);
  if ("error" in scoped) return err(scoped.error as string);
  if (scoped.item.type !== "APPROVAL") {
    return err("This item is not an approval item.");
  }

  await prisma.$transaction(async (tx) => {
    await tx.checklistItem.update({
      where: { id: scoped.item.id },
      data: {
        status: decision,
        clientNote: comment?.trim() || null,
      },
    });
    const status = await nextProjectStatus(scoped.project.id, tx);
    await tx.project.update({ where: { id: scoped.project.id }, data: { status } });
  });

  revalidatePortal(token, scoped.project.id);
  return { ok: true };
}
