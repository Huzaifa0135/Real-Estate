import Link from "next/link";
import Image from "next/image";
import { Search, MapPin, Building2, Shield, BadgeCheck, Cpu, Scale, ArrowRight, House, Building } from "lucide-react";

const featuredProjects = [
  {
    id: "1",
    title: "Bahria Town Phase 8",
    location: "Islamabad",
    price: "PKR 45 Lac - 2.5 Cr",
    type: "Residential",
    status: "Verified",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "2",
    title: "DHA Valley",
    location: "Islamabad",
    price: "PKR 35 Lac - 1.8 Cr",
    type: "Residential",
    status: "Verified",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "3",
    title: "Capital Smart City",
    location: "Rawalpindi",
    price: "PKR 28 Lac - 1.2 Cr",
    type: "Mixed",
    status: "Verified",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "4",
    title: "Park View City",
    location: "Islamabad",
    price: "PKR 55 Lac - 3 Cr",
    type: "Residential",
    status: "Under Review",
  },
];

const trustIndicators = [
  { icon: BadgeCheck, title: "Verified Listings", description: "Every project verified for authenticity" },
  { icon: Shield, title: "Secure Payments", description: "Transparent and secure transactions" },
  { icon: Cpu, title: "AI-Powered Search", description: "Smart recommendations for investors" },
  { icon: Scale, title: "Legal Verification", description: "Document and compliance checks" },
];

export default function Home() {
  return (
    <div className="bg-background text-foreground min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-primary text-primary-foreground">
        <div className="max-w-7xl mx-auto px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-3xl">
            <p className="text-secondary font-semibold tracking-wide uppercase text-sm mb-4">
              Housing Transparency & Investor Intelligence
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight mb-6">
              Find Your Perfect Property in Pakistan
            </h1>
            <p className="text-lg sm:text-xl text-primary-foreground/80 mb-10 max-w-2xl">
              Discover verified housing projects, compare options, and make confident investment decisions with transparent data and trusted insights.
            </p>
          </div>

          {/* Search Bar */}
          <div className="bg-card text-foreground rounded-xl shadow-xl border border-border p-4 sm:p-6 max-w-5xl">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-muted-foreground">Location</label>
                <div className="flex items-center gap-2 border border-border rounded-lg px-3 py-2.5 bg-background">
                  <MapPin className="h-5 w-5 text-secondary flex-shrink-0" />
                  <input
                    type="text"
                    placeholder="City or area"
                    className="w-full bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-muted-foreground">Property Type</label>
                <div className="flex items-center gap-2 border border-border rounded-lg px-3 py-2.5 bg-background">
                  <Building2 className="h-5 w-5 text-secondary flex-shrink-0" />
                  <select className="w-full bg-transparent outline-none text-foreground">
                    <option value="">All types</option>
                    <option value="residential">Residential</option>
                    <option value="commercial">Commercial</option>
                    <option value="mixed">Mixed</option>
                  </select>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-sm font-medium text-muted-foreground">Price Range</label>
                <div className="flex items-center gap-2 border border-border rounded-lg px-3 py-2.5 bg-background">
                  <House className="h-5 w-5 text-secondary flex-shrink-0" />
                  <select className="w-full bg-transparent outline-none text-foreground">
                    <option value="">Any range</option>
                    <option value="0-50">Up to 50 Lac</option>
                    <option value="50-100">50 Lac - 1 Cr</option>
                    <option value="100+">1 Cr+</option>
                  </select>
                </div>
              </div>
              <div className="flex items-end">
                <button className="w-full bg-secondary text-secondary-foreground font-semibold py-3 px-6 rounded-lg hover:opacity-90 transition-opacity flex items-center justify-center gap-2 min-h-[44px]">
                  <Search className="h-5 w-5" />
                  Search
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Projects */}
      <section className="py-16 sm:py-20 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-2">Featured Projects</h2>
              <p className="text-muted-foreground">Explore verified housing projects across Pakistan</p>
            </div>
            <Link href="/projects" className="text-secondary font-semibold flex items-center gap-1 hover:gap-2 transition-all">
              View all projects <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProjects.map((project) => (
              <article
                key={project.id}
                className="bg-card border border-border rounded-xl overflow-hidden shadow-sm hover:shadow-md hover:border-secondary transition-all flex flex-col"
              >
                <div className="aspect-[4/3] bg-muted flex items-center justify-center border-b border-border">
                  <Building className="h-12 w-12 text-muted-foreground/50" />
                </div>
                <div className="p-4 flex flex-col flex-grow">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-secondary bg-secondary/10 px-2 py-1 rounded">
                      {project.type}
                    </span>
                    <span className={`text-xs font-medium px-2 py-1 rounded ${
                      project.status === "Verified"
                        ? "text-primary bg-primary/10"
                        : "text-muted-foreground bg-muted"
                    }`}>
                      {project.status}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-1">{project.title}</h3>
                  <p className="text-sm text-muted-foreground flex items-center gap-1 mb-2">
                    <MapPin className="h-4 w-4" /> {project.location}
                  </p>
                  <p className="text-sm font-semibold text-foreground mb-4">{project.price}</p>
                  <div className="mt-auto">
                    <Link
                      href="/projects"
                      className="inline-flex items-center justify-center w-full bg-primary text-primary-foreground text-sm font-semibold py-2.5 rounded-lg hover:opacity-90 transition-opacity min-h-[44px]"
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="py-16 sm:py-20 bg-card border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-foreground mb-2">Why Trust EasyProperty</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Built for transparency, security, and smarter real estate decisions
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {trustIndicators.map((item) => (
              <div
                key={item.title}
                className="bg-background border border-border rounded-xl p-6 text-center hover:border-secondary transition-colors"
              >
                <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-secondary/10 flex items-center justify-center">
                  <item.icon className="h-7 w-7 text-secondary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 sm:py-20 bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">Join EasyProperty Today</h2>
          <p className="text-lg text-primary-foreground/80 mb-8 max-w-2xl mx-auto">
            Create an account to compare projects, track enquiries, and access verified property insights tailored for investors and societies.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register"
              className="inline-flex items-center justify-center bg-secondary text-secondary-foreground font-semibold px-8 py-3 rounded-lg hover:opacity-90 transition-opacity min-h-[44px]"
            >
              Register Now
            </Link>
            <Link
              href="/projects"
              className="inline-flex items-center justify-center border border-primary-foreground/30 text-primary-foreground font-semibold px-8 py-3 rounded-lg hover:bg-primary-foreground/10 transition-colors min-h-[44px]"
            >
              Browse Projects
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}