import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = "agency@demo.com";
  const passwordHash = await bcrypt.hash("password123", 12);

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      name: "Demo Agency",
      passwordHash,
    },
    create: {
      name: "Demo Agency",
      email,
      passwordHash,
    },
  });

  const workspace =
    (await prisma.workspace.findFirst({
      where: { slug: "pixelcraft-studio" },
    })) ??
    (await prisma.workspace.create({
      data: {
        name: "PixelCraft Studio",
        slug: "pixelcraft-studio",
        plan: "FREE",
        brandColor: "#4f46e5",
      },
    }));

  await prisma.workspaceMember.upsert({
    where: {
      workspaceId_userId: {
        workspaceId: workspace.id,
        userId: user.id,
      },
    },
    update: { role: "OWNER" },
    create: {
      workspaceId: workspace.id,
      userId: user.id,
      role: "OWNER",
    },
  });

  const client = await prisma.client.upsert({
    where: { id: "demo-client-acme" },
    update: {
      name: "Acme Co",
      email: "client@acme.com",
      company: "Acme Co",
      workspaceId: workspace.id,
    },
    create: {
      id: "demo-client-acme",
      workspaceId: workspace.id,
      name: "Acme Co",
      email: "client@acme.com",
      company: "Acme Co",
    },
  });

  const project = await prisma.project.upsert({
    where: { id: "demo-project-website-launch" },
    update: {
      title: "Website Launch Onboarding",
      workspaceId: workspace.id,
      clientId: client.id,
      status: "ONBOARDING",
    },
    create: {
      id: "demo-project-website-launch",
      workspaceId: workspace.id,
      clientId: client.id,
      title: "Website Launch Onboarding",
      status: "ONBOARDING",
      // magicToken uses default cuid()
    },
  });

  const items = [
    {
      id: "demo-item-1",
      title: "Brand assets",
      description: "Upload a link to your logo files and brand guidelines.",
      type: "FILE_UPLOAD" as const,
      order: 1,
    },
    {
      id: "demo-item-2",
      title: "Homepage copy",
      description: "Share your homepage headline, subheadline, and key CTA.",
      type: "INFO_INPUT" as const,
      order: 2,
    },
    {
      id: "demo-item-3",
      title: "Approve project timeline",
      description: "Review and approve the proposed launch timeline.",
      type: "APPROVAL" as const,
      order: 3,
    },
    {
      id: "demo-item-4",
      title: "Reference websites",
      description: "Provide links to 2-3 websites you like and why.",
      type: "INFO_INPUT" as const,
      order: 4,
    },
  ];

  for (const item of items) {
    await prisma.checklistItem.upsert({
      where: { id: item.id },
      update: {
        projectId: project.id,
        title: item.title,
        description: item.description,
        type: item.type,
        order: item.order,
        status: "PENDING",
      },
      create: {
        id: item.id,
        projectId: project.id,
        title: item.title,
        description: item.description,
        type: item.type,
        order: item.order,
        status: "PENDING",
      },
    });
  }

  console.log("Seed complete:");
  console.log("- User: agency@demo.com / password123");
  console.log(`- Workspace: ${workspace.name} (${workspace.id})`);
  console.log(`- Client: ${client.name} (${client.id})`);
  console.log(`- Project: ${project.title} (${project.id})`);
  console.log(`- Portal token: ${project.magicToken}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
