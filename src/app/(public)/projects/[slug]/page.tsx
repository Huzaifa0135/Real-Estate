import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Metadata } from "next";

export const revalidate = 1800;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = await prisma.project.findFirst({
    where: { slug },
    include: { organization: { select: { name: true } } },
  });

  if (!project) {
    return { title: "Project Not Found" };
  }

  return {
    title: `${project.title} - EasyProperty`,
    description: `${project.description ?? project.title} in ${project.city}, ${project.informationSource ?? ""}`,
    openGraph: {
      title: project.title,
      description: project.description ?? undefined,
      type: "website",
    },
  };
}

export default async function PublicProjectPage({ params }: { params: Promise<{ slug: string }> }) {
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
    },
  });

  if (!project) {
    notFound();
  }

  const formatPrice = (min: number | null, max: number | null) => {
    if (!min && !max) return "Price on request";
    if (min && max) return `PKR ${min.toLocaleString()} - ${max.toLocaleString()}`;
    if (min) return `From PKR ${min.toLocaleString()}`;
    if (max) return `Up to PKR ${max.toLocaleString()}`;
    return "—";
  };

  const priceFrom = project.priceFrom?.toNumber() ?? null;
  const priceTo = project.priceTo?.toNumber() ?? null;

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <article>
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">{project.title}</h1>
          <p className="text-muted-foreground text-lg">
            {project.city} · {formatPrice(priceFrom, priceTo)}
          </p>
          <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
            <span>Organization: {project.organization.name}</span>
            <span>Status: Published</span>
            <span>Source: {project.informationSource}</span>
          </div>
        </header>

        {project.description && (
          <section className="mb-8">
            <h2 className="text-xl font-semibold text-foreground mb-2">Description</h2>
            <p className="text-foreground/80">{project.description}</p>
          </section>
        )}

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-foreground mb-4">Project Details</h2>
          <div className="grid gap-4 sm:grid-cols-2 bg-card p-6 rounded-lg border border-border">
            <div>
              <p className="text-sm text-muted-foreground">City</p>
              <p className="text-foreground">{project.city}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Project Type</p>
              <p className="text-foreground">{project.projectType}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Price Range</p>
              <p className="text-foreground font-medium">{formatPrice(priceFrom, priceTo)}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Organization</p>
              <p className="text-foreground">{project.organization.name}</p>
            </div>
            {project.area && (
              <div>
                <p className="text-sm text-muted-foreground">Area</p>
                <p className="text-foreground">{project.area}</p>
              </div>
            )}
            {project.launchDate && (
              <div>
                <p className="text-sm text-muted-foreground">Launch Date</p>
                <p className="text-foreground">{new Date(project.launchDate).toLocaleDateString()}</p>
              </div>
            )}
          </div>
        </section>

        <section className="mb-8">
          <h2 className="text-xl font-semibold text-foreground mb-4">Verified Documents</h2>
          {project.documents.length === 0 ? (
            <p className="text-muted-foreground">
              No verified documents yet for this project.
            </p>
          ) : (
            <ul className="space-y-2">
              {project.documents.map((doc) => (
                <li
                  key={doc.id}
                  className="flex items-center justify-between bg-card p-4 rounded-lg border border-border"
                >
                  <span className="text-foreground">
                    {doc.title}
                    <span className="text-muted-foreground">
                      {" "}· {doc.type.replace("_", " ")}
                    </span>
                  </span>
                  <span className="text-sm text-success font-medium">
                    Verified
                    {doc.verifiedAt
                      ? ` ${new Date(doc.verifiedAt).toLocaleDateString()}`
                      : ""}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-8">
          <a
            href={`/login?next=/projects/${slug}`}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-md font-medium hover:bg-primary/90 transition-colors"
          >
            Contact Society
          </a>
        </section>
      </article>
    </div>
  );
}