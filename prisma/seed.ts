// Demo seed data for local development only.
// Safe to run more than once: organization and project are upserted by slug.
// Run with: npx tsx prisma/seed.ts
// Requires at least one registered user (used as project creator).

import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is missing");

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

async function main() {
  const user = await prisma.user.findFirst({ orderBy: { createdAt: "asc" } });
  if (!user) {
    console.log("No user found. Register a user first, then run the seed again.");
    return;
  }

  const organization = await prisma.organization.upsert({
    where: { slug: "demo-developers" },
    update: {},
    create: {
      name: "Demo Developers",
      slug: "demo-developers",
      type: "DEVELOPER",
      description: "Demonstration organization created by the seed script.",
      city: "Bhakkar",
      contactEmail: "demo@example.com",
      verificationStatus: "APPROVED",
      publicationStatus: "PUBLISHED",
    },
  });

  await prisma.organizationMembership.upsert({
    where: {
      organizationId_userId: {
        organizationId: organization.id,
        userId: user.id,
      },
    },
    update: {},
    create: {
      organizationId: organization.id,
      userId: user.id,
      role: "MANAGER",
    },
  });

  const project = await prisma.project.upsert({
    where: {
      organizationId_slug: {
        organizationId: organization.id,
        slug: "demo-residency",
      },
    },
    update: {
      status: "PUBLISHED",
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    },
    create: {
      organizationId: organization.id,
      title: "Demo Residency",
      slug: "demo-residency",
      description: "Demonstration project created by the seed script.",
      city: "Bhakkar",
      projectType: "RESIDENTIAL",
      priceFrom: 2500000,
      priceTo: 7500000,
      status: "PUBLISHED",
      informationSource: "Seed demo data",
      createdById: user.id,
      expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    },
  });

  console.log(`Seed done: ${organization.name} / ${project.title}`);
  console.log(`Public page: /projects/${project.slug}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
