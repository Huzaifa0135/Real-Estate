import Link from "next/link";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, FileCheck2, FolderKanban, Globe2, Settings, ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/lib/auth-utils";

const actions = [
  {
    href: "/admin/documents",
    title: "Review Documents",
    text: "Approve or reject submitted project documents. This is your main admin task.",
    icon: FileCheck2,
    badge: "Main task",
  },
  {
    href: "/organizations/projects",
    title: "Manage Projects",
    text: "Open project list, edit projects, plots, and document register.",
    icon: FolderKanban,
    badge: "Projects",
  },
  {
    href: "/organizations/settings",
    title: "Organization Settings",
    text: "Check organization profile, members, and verification status.",
    icon: Settings,
    badge: "Organization",
  },
  {
    href: "/projects",
    title: "View Public Projects",
    text: "See what normal users see on the public directory.",
    icon: Globe2,
    badge: "Public view",
  },
];

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();

  if (!user) redirect("/login?next=/admin");
  if (user.role !== "PLATFORM_ADMIN") redirect("/dashboard");

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <section className="mb-8 rounded-3xl bg-gradient-to-br from-primary to-emerald-950 p-6 text-primary-foreground shadow-lg sm:p-10">
        <p className="mb-2 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-accent">
          <ShieldCheck className="h-4 w-4" /> Platform Admin
        </p>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Admin Dashboard</h1>
        <p className="mt-3 max-w-2xl text-base text-emerald-50/90">
          Start with Review Documents. Other cards are shortcuts to projects, organization settings, and public view.
        </p>
      </section>

      <section aria-labelledby="admin-actions">
        <h2 id="admin-actions" className="text-2xl font-extrabold tracking-tight text-foreground">What do you want to do?</h2>
        <p className="mb-5 mt-1 text-sm text-muted-foreground">Tap one card. No placeholder cards, no confusing zeros.</p>

        <div className="grid gap-5 sm:grid-cols-2">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.href} href={action.href} className="group block">
                <Card className="h-full">
                  <CardHeader className="flex flex-row items-start justify-between gap-4">
                    <span className="rounded-2xl bg-secondary p-3 text-primary ring-1 ring-border">
                      <Icon className="h-6 w-6" />
                    </span>
                    <span className="rounded-full bg-accent/15 px-3 py-1 text-xs font-bold text-accent-foreground ring-1 ring-accent/30">
                      {action.badge}
                    </span>
                  </CardHeader>
                  <CardContent>
                    <CardTitle className="flex items-center justify-between gap-3 text-xl">
                      {action.title}
                      <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-300 group-hover:translate-x-1 group-hover:text-accent" />
                    </CardTitle>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{action.text}</p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      <Card className="mt-8 border-accent/40 bg-secondary/60">
        <CardContent className="p-6">
          <h2 className="font-extrabold text-foreground">Admin flow</h2>
          <ol className="mt-3 grid gap-3 text-sm leading-6 text-muted-foreground sm:grid-cols-3">
            <li><strong className="text-foreground">1. User submits</strong><br />Organization uploads document and clicks Submit for Review.</li>
            <li><strong className="text-foreground">2. Admin reviews</strong><br />Open Review Documents and approve or reject with reason.</li>
            <li><strong className="text-foreground">3. Public sees verified</strong><br />Approved document shows as Verified on public project page.</li>
          </ol>
        </CardContent>
      </Card>
    </main>
  );
}