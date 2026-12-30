import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export type CurrentWorkspace = {
  userId: string;
  userEmail: string | null | undefined;
  membership: {
    id: string;
    role: "OWNER" | "MEMBER";
    workspaceId: string;
  };
  workspace: {
    id: string;
    name: string;
    slug: string;
    brandColor: string | null;
    logoUrl: string | null;
    plan: "FREE" | "PRO";
    lemonSqueezyCustomerId: string | null;
  };
};

/**
 * Returns the authenticated user's workspace context.
 * Enforces authentication and workspace membership.
 * All agency queries/mutations must scope to the returned workspace.id.
 */
export async function getCurrentUserWorkspace(): Promise<CurrentWorkspace> {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const membership = await prisma.workspaceMember.findFirst({
    where: { userId: session.user.id },
    include: {
      workspace: {
        select: {
          id: true,
          name: true,
          slug: true,
          brandColor: true,
          logoUrl: true,
          plan: true,
          lemonSqueezyCustomerId: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  if (!membership) {
    redirect("/login");
  }

  return {
    userId: session.user.id,
    userEmail: session.user.email,
    membership: {
      id: membership.id,
      role: membership.role,
      workspaceId: membership.workspaceId,
    },
    workspace: membership.workspace,
  };
}

/**
 * Asserts that a resource belongs to the given workspace. Use for defense-in-depth.
 */
export function assertWorkspaceOwnership(
  resourceWorkspaceId: string,
  workspaceId: string
) {
  if (resourceWorkspaceId !== workspaceId) {
    throw new Error("Forbidden: workspace access denied");
  }
}
