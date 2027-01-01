import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const revalidate = 1800;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await prisma.project.findFirst({
    where: { slug, status: "PUBLISHED" },
    select: { title: true, description: true, city: true },
  });

  if (!project) return { title: "Project Not Found — EasyProperty" };

  return {
    title: `${project.title} — EasyProperty`,
    description:
      project.description ??
      `${project.title} in ${project.city}. View price, plots, source, and verified document status.`,
  };
}

function formatPrice(priceFrom: number | null, priceTo: number | null) {
  if (!priceFrom && !priceTo) return "Price on request";
  if (priceFrom && priceTo)
    return `PKR ${priceFrom.toLocaleString("en-PK")} – ${priceTo.toLocaleString("en-PK")}`;
  if (priceFrom) return `From PKR ${priceFrom.toLocaleString("en-PK")}`;
  return `Up to PKR ${priceTo?.toLocaleString("en-PK")}`;
}

function formatDate(date: Date) {
  return date.toLocaleDateString("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function PublicProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const project = await prisma.project.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: {
      organization: {
        select: { id: true, name: true, slug: true, city: true },
      },
      documents: {
        where: { status: "VERIFIED", deletedAt: null },
        select: { id: true, title: true, type: true, verifiedAt: true },
        orderBy: { verifiedAt: "desc" },
      },
      plots: { select: { status: true } },
    },
  });

  if (!project) notFound();

  const availablePlots = project.plots.filter(
    (plot) => plot.status === "AVAILABLE"
  ).length;
  const reservedPlots = project.plots.filter(
    (plot) => plot.status === "RESERVED"
  ).length;
  const soldPlots = project.plots.filter(
    (plot) => plot.status === "SOLD"
  ).length;

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <Link href="/projects" className="font-bold text-primary hover:underline">
        ← Back to Projects
      </Link>

      <header className="mt-6 rounded-3xl bg-gradient-to-br from-primary to-emerald-950 p-6 text-primary-foreground shadow-lg sm:p-10">
        <div className="flex flex-wrap gap-2">
          <Badge variant="secondary">Published</Badge>
          <Badge variant="secondary">
            {project.documents.length} verified document
            {project.documents.length === 1 ? "" : "s"}
          </Badge>
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
          {project.title}
        </h1>
        <p className="mt-2 text-emerald-50/90">
          {project.city}
          {project.area ? ` · ${project.area}` : ""} · by{" "}
          {project.organization.name}
        </p>
        <p className="mt-5 text-2xl font-extrabold text-accent">
          {formatPrice(
            project.priceFrom?.toNumber() ?? null,
            project.priceTo?.toNumber() ?? null
          )}
        </p>
        <p className="mt-3 text-sm text-emerald-50/80">
          Source: {project.informationSource} · Last updated:{" "}
          {formatDate(project.updatedAt)}
        </p>
      </header>

      {project.description ? (
        <section className="mt-8">
          <h2 className="text-2xl font-bold text-foreground">About this project</h2>
          <p className="mt-3 leading-7 text-muted-foreground">
            {project.description}
          </p>
        </section>
      ) : null}

      <section className="mt-8 grid gap-5 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Available Plots</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-extrabold text-primary">{availablePlots}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Reserved Plots</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-extrabold text-primary">{reservedPlots}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Sold Plots</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-extrabold text-primary">{soldPlots}</p>
          </CardContent>
        </Card>
      </section>

      <section className="mt-8">
        <h2 className="text-2xl font-bold text-foreground">Verified Documents</h2>
        <p className="mt-2 text-muted-foreground">
          Only admin-verified document status is public. Private document files
          are not shown.
        </p>
        {project.documents.length === 0 ? (
          <Card className="mt-4">
            <CardContent className="py-8 text-muted-foreground">
              No verified documents yet for this project.
            </CardContent>
          </Card>
        ) : (
          <ul className="mt-4 grid gap-3">
            {project.documents.map((doc) => (
              <li
                key={doc.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4"
              >
                <span className="font-semibold text-foreground">
                  {doc.title}
                  <span className="font-normal text-muted-foreground">
                    {" "}· {doc.type.replaceAll("_", " ")}
                  </span>
                </span>
                <Badge variant="success">
                  Verified{doc.verifiedAt ? ` ${formatDate(doc.verifiedAt)}` : ""}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-10 rounded-3xl border border-border bg-card p-6 sm:p-8">
        <h2 className="text-2xl font-bold text-foreground">Interested in this project?</h2>
        <p className="mt-2 leading-7 text-muted-foreground">
          Login to contact the society and keep your enquiry saved in your
          profile.
        </p>
        <Link
          href={`/login?next=/projects/${slug}`}
          className="mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-primary px-6 py-3 font-bold text-primary-foreground transition hover:opacity-90"
        >
          Contact Society
        </Link>
      </section>
    </main>
  );
}