import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const organization = await prisma.organization.findUnique({
    where: { slug },
    select: { name: true, description: true, city: true, logoUrl: true },
  });
  
  if (!organization) {
    return { title: "Organization Not Found" };
  }
  
  return {
    title: `${organization.name} | EasyProperty`,
    description: organization.description || `Explore projects by ${organization.name} in ${organization.city}`,
    openGraph: {
      title: organization.name,
      description: organization.description || `Explore projects by ${organization.name} in ${organization.city}`,
      type: "profile",
      images: organization.logoUrl ? [{ url: organization.logoUrl }] : [],
    },
    other: {
      "json-ld": JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Organization",
        name: organization.name,
        url: `https://easyproperty.com/organizations/${slug}`,
        logo: organization.logoUrl,
        address: {
          "@type": "PostalAddress",
          addressLocality: organization.city,
        },
      }),
    },
  };
}

export const revalidate = 3600; // 1 hour ISR

export default async function OrganizationProfilePage({ params }: Props) {
  const { slug } = await params;
  
  const organization = await prisma.organization.findUnique({
    where: { slug },
    include: {
      projects: {
        where: { status: "PUBLISHED" },
        orderBy: { createdAt: "desc" },
        take: 6,
        select: {
          id: true,
          title: true,
          slug: true,
          city: true,
          priceFrom: true,
          priceTo: true,
          currency: true,
          status: true,
          projectType: true,
        },
      },
      _count: {
        select: { projects: true },
      },
    },
  });
  
  if (!organization || organization.verificationStatus !== "APPROVED") {
    notFound();
  }
  
  const formatPrice = (price: unknown) => {
    if (!price) return "Price on request";
    const num = Number(price);
    if (num >= 10000000) {
      return `PKR ${(num / 10000000).toFixed(1)} Cr`;
    }
    if (num >= 100000) {
      return `PKR ${(num / 100000).toFixed(1)} Lakh`;
    }
    return `PKR ${num.toLocaleString()}`;
  };
  
  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="relative bg-primary text-primary-foreground py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                {organization.logoUrl && (
                  <Image
                    src={organization.logoUrl}
                    alt={organization.name}
                    width={64}
                    height={64}
                    className="rounded-lg bg-white/10 p-2"
                  />
                )}
                <div>
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-success/20 text-success text-sm font-medium">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
                    </span>
                    Verified
                  </span>
                  <span className="px-3 py-1 rounded-full bg-white/10 text-white/80 text-sm font-medium capitalize">
                    {organization.type.toLowerCase()}
                  </span>
                </div>
              </div>
              <h1 className="text-4xl lg:text-5xl font-bold tracking-tight mb-4">
                {organization.name}
              </h1>
              <p className="text-primary-foreground/80 text-lg max-w-2xl">
                {organization.description || `Leading ${organization.type.toLowerCase()} in ${organization.city}`}
              </p>
            </div>
            <div className="flex flex-wrap gap-4 lg:w-auto">
              <Link
                href={`/projects?org=${slug}`}
                className="inline-flex items-center gap-2 px-6 py-3 bg-secondary text-secondary-foreground font-semibold rounded-lg hover:bg-secondary/90 transition-colors"
              >
                View All Projects
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
      
      {/* About Section */}
      <section className="py-16 lg:py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
            <div className="lg:col-span-2">
              <h2 className="text-2xl lg:text-3xl font-bold text-foreground mb-6">About {organization.name}</h2>
              <div className="prose prose-lg text-muted-foreground max-w-none">
                <p>{organization.description || "No description provided."}</p>
                <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-6">
                  <div>
                    <p className="text-sm text-muted-foreground">Type</p>
                    <p className="font-semibold text-foreground capitalize">{organization.type.toLowerCase()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">City</p>
                    <p className="font-semibold text-foreground">{organization.city}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status</p>
                    <p className="font-semibold text-success">Verified</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Projects</p>
                    <p className="font-semibold text-foreground">{organization._count.projects}</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Contact Card */}
            <div className="lg:col-span-1">
              <div className="bg-card border border-border rounded-xl p-6 sticky top-24">
                <h3 className="text-lg font-semibold text-foreground mb-4">Contact Information</h3>
                <dl className="space-y-4">
                  {organization.address && (
                    <div>
                      <dt className="text-sm text-muted-foreground">Address</dt>
                      <dd className="text-foreground">{organization.address}, {organization.city}</dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-sm text-muted-foreground">Email</dt>
                    <dd className="text-foreground">
                      <a href={`mailto:${organization.contactEmail}`} className="text-secondary hover:underline">
                        {organization.contactEmail}
                      </a>
                    </dd>
                  </div>
                  {organization.contactPhone && (
                    <div>
                      <dt className="text-sm text-muted-foreground">Phone</dt>
                      <dd className="text-foreground">
                        <a href={`tel:${organization.contactPhone}`} className="text-secondary hover:underline">
                          {organization.contactPhone}
                        </a>
                      </dd>
                    </div>
                  )}
                  {organization.website && (
                    <div>
                      <dt className="text-sm text-muted-foreground">Website</dt>
                      <dd className="text-foreground">
                        <a href={organization.website} target="_blank" rel="noopener noreferrer" className="text-secondary hover:underline">
                          {organization.website.replace(/^https?:\/\//, "")}
                        </a>
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>
      
      {/* Projects Section */}
      {organization.projects.length > 0 && (
        <section className="py-16 lg:py-24 bg-muted/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl lg:text-3xl font-bold text-foreground">Featured Projects</h2>
              <Link
                href={`/projects?org=${slug}`}
                className="text-secondary hover:underline font-medium"
              >
                View All ({organization._count.projects})
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {organization.projects.map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.slug}`}
                  className="group bg-card border border-border rounded-xl overflow-hidden transition-all hover:shadow-lg hover:border-primary/50"
                >
                  <div className="aspect-video bg-muted relative overflow-hidden">
                    <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                      <svg className="h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-primary/10 text-primary capitalize">
                        {project.projectType.toLowerCase()}
                      </span>
                      <span className="px-2 py-0.5 text-xs font-medium rounded-full bg-success/10 text-success">
                        {project.status}
                      </span>
                    </div>
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors mb-1">
                      {project.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-3">{project.city}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-foreground">
                        {formatPrice(project.priceFrom)} - {formatPrice(project.priceTo)}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
      
      {/* CTA Section */}
      <section className="py-16 lg:py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl lg:text-3xl font-bold text-foreground mb-4">Interested in a project?</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Browse all projects by {organization.name} and submit enquiries for properties that interest you.
          </p>
          <Link
            href={`/projects?org=${slug}`}
            className="inline-flex items-center gap-2 px-8 py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/90 transition-colors"
          >
            Explore Projects
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </div>
  );
}