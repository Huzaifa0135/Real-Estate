import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, Building2, FolderKanban, Home, Search, Settings, ShieldCheck, UserRound } from "lucide-react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth-utils";

const actions = [
  {
    href: "/projects",
    title: "Browse Public Projects",
    text: "See published housing projects with prices and verified documents.",
    icon: Search,
  },
  {
    href: "/organizations/projects",
    title: "Manage My Projects",
    text: "Create, edit, publish, and check plots/documents for your organization.",
    icon: FolderKanban,
  },
  {
    href: "/organizations/settings",
    title: "Organization Settings",
    text: "Update organization profile, members, and verification documents.",
    icon: Settings,
  },
  {
    href: "/",
    title: "Go to Homepage",
    text: "Return to the public website and featured projects.",
    icon: Home,
  },
];

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");
  const membership = user.memberships[0];
  const isAdmin = user.role === "PLATFORM_ADMIN";
  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <section className="mb-8 rounded-3xl bg-gradient-to-br from-primary to-emerald-950 p-6 text-primary-foreground shadow-lg sm:p-10">
        <p className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-accent">Dashboard</p>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Welcome, {user.name || "EasyProperty User"}</h1>
        <p className="mt-3 max-w-2xl text-base text-emerald-50/90">
          One account for investor tools, listings, and society management. Choose one clear action below.
        </p>
      </section>

      <section aria-labelledby="quick-actions">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 id="quick-actions" className="text-2xl font-extrabold tracking-tight text-foreground">What do you want to do?</h2>
            <p className="mt-1 text-sm text-muted-foreground">Tap a card. Each card goes to one clear place.</p>
          </div>
          <Building2 className="hidden h-8 w-8 text-accent sm:block" />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.href + action.title} href={action.href} className="group block">
                <Card className="h-full">
                  <CardHeader className="flex flex-row items-start justify-between gap-4">
                    <span className="rounded-2xl bg-secondary p-3 text-primary ring-1 ring-border">
                      <Icon className="h-6 w-6" />
                    </span>
                    <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1 group-hover:text-accent" />
                  </CardHeader>
                  <CardContent>
                    <CardTitle className="text-xl">{action.title}</CardTitle>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{action.text}</p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        <Card><CardContent className="p-6"><UserRound className="mb-3 h-6 w-6 text-primary" /><h2 className="font-extrabold">My Profile</h2><p className="mt-2 text-sm text-muted-foreground">Photo, name, account summary, and My Society action.</p><Link href="/profile" className="mt-4 inline-flex font-bold text-primary hover:underline">Open Profile</Link></CardContent></Card>
        <Card><CardContent className="p-6"><Building2 className="mb-3 h-6 w-6 text-primary" /><h2 className="font-extrabold">{membership ? "My Society" : "Create Society"}</h2><p className="mt-2 text-sm text-muted-foreground">{membership ? `Manage ${membership.organization.name} projects, plots, and documents.` : "Create a society and become its manager. Investor access stays."}</p><Link href={membership ? "/organizations/projects" : "/organizations/new"} className="mt-4 inline-flex font-bold text-primary hover:underline">{membership ? "Manage Society" : "Create Society"}</Link></CardContent></Card>
        {isAdmin ? <Card><CardContent className="p-6"><ShieldCheck className="mb-3 h-6 w-6 text-primary" /><h2 className="font-extrabold">Platform Admin</h2><p className="mt-2 text-sm text-muted-foreground">Review documents and moderate EasyProperty.</p><Link href="/admin" className="mt-4 inline-flex font-bold text-primary hover:underline">Open Admin</Link></CardContent></Card> : null}
      </div>

      <Card className="mt-8 border-accent/40 bg-secondary/60">
        <CardContent className="p-6">
          <h2 className="font-extrabold text-foreground">Simple guide</h2>
          <ol className="mt-3 grid gap-3 text-sm leading-6 text-muted-foreground sm:grid-cols-3">
            <li><strong className="text-foreground">1. Browse</strong><br />Open public projects and compare price/location.</li>
            <li><strong className="text-foreground">2. Verify</strong><br />Check Verified Documents on project detail page.</li>
            <li><strong className="text-foreground">3. Manage</strong><br />Organization users manage projects, plots, and documents.</li>
          </ol>
        </CardContent>
      </Card>
    </main>
  );
}