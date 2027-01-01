import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const revalidate = 1800;

export const metadata: Metadata = {
  title: "Projects — EasyProperty",
  description:
    "Browse published housing projects in Pakistan with verified document status, source, and last update date.",
};

function formatPrice(priceFrom: number | null, priceTo: number | null) {
  if (!priceFrom && !priceTo) return "Price on request";
  if (priceFrom && priceTo)
    return `PKR ${priceFrom.toLocaleString("en-PK")} – ${priceTo.toLocaleString("en-PK")}`;
  if (priceFrom) return `From PKR ${priceFrom.toLocaleString("en-PK")}`;
  return `Up to PKR ${priceTo?.toLocaleString("en-PK")}`;
}

export default async function ProjectsPage() {
  const projects = await prisma.project.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { updatedAt: "desc" },
    include: {
      organization: { select: { name: true, city: true } },
      documents: {
        where: { status: "VERIFIED", deletedAt: null },
        select: { id: true },
      },
      plots: { select: { status: true } },
    },
  });

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <header className="mb-8">
        <p className="text-sm font-bold uppercase tracking-[0.2em] text-primary">
          Public Directory
        </p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
          Housing Projects in Pakistan
        </h1>
        <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
          Only published projects are shown. Every card shows its source,
          last update date, and verified document status, so you can decide
          with clear information.
        </p>
      </header>

      {projects.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <h2 className="text-xl font-bold text-foreground">
              No published projects yet
            </h2>
            <p className="mt-2 text-muted-foreground">
              Societies can create a project from their dashboard and publish
              it after review.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const availablePlots = project.plots.filter(
              (plot) => plot.status === "AVAILABLE"
            ).length;

            return (
              <Card key={project.id} className="flex h-full flex-col">
                <CardHeader>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge>Published</Badge>
                    <Badge variant="secondary">
                      {project.documents.length} verified document
                      {project.documents.length === 1 ? "" : "s"}
                    </Badge>
                  </div>
                  <CardTitle className="pt-3 text-xl">{project.title}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {project.city}
                    {project.area ? ` · ${project.area}` : ""} ·{" "}
                    {project.organization.name}
                  </p>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col">
                  <p className="text-lg font-extrabold text-primary">
                    {formatPrice(
                      project.priceFrom?.toNumber() ?? null,
                      project.priceTo?.toNumber() ?? null
                    )}
                  </p>
                  <dl className="mt-4 grid gap-2 text-sm text-muted-foreground">
                    <div className="flex justify-between gap-4">
                      <dt>Available plots</dt>
                      <dd className="font-semibold text-foreground">
                        {availablePlots}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt>Source</dt>
                      <dd className="text-right font-semibold text-foreground">
                        {project.informationSource}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4">
                      <dt>Last updated</dt>
                      <dd className="font-semibold text-foreground">
                        {project.updatedAt.toLocaleDateString("en-PK", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </dd>
                    </div>
                  </dl>
                  <Link
                    href={`/projects/${project.slug}`}
                    className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-primary px-5 py-3 font-bold text-primary-foreground transition hover:opacity-90"
                  >
                    View Project
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </main>
  );
}
