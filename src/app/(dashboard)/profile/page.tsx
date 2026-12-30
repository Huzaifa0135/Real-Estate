import Link from "next/link";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth-utils";
import { ArrowRight, Building2, Heart, Mail, ShieldCheck, UserRound } from "lucide-react";
import { ProfileEditForm } from "./profile-edit-form";

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/profile");

  const membership = user.memberships[0];
  const isAdmin = user.role === "PLATFORM_ADMIN";
  const capabilityText = [
    "Normal User",
    "Investor Tools",
    membership ? `Society ${membership.role === "MANAGER" ? "Manager" : "Staff"}` : null,
    isAdmin ? "Platform Admin" : null,
  ]
    .filter(Boolean)
    .join(" • ");

  const initials = (user.name || user.email || "U")
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <section className="mb-8 rounded-3xl bg-gradient-to-br from-primary to-emerald-950 p-6 text-primary-foreground shadow-lg sm:p-10">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          {user.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={user.image} alt={user.name || "Profile"} className="h-24 w-24 rounded-3xl object-cover ring-4 ring-accent/60" />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-accent text-3xl font-extrabold text-accent-foreground ring-4 ring-white/20">
              {initials}
            </div>
          )}
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-accent">My Profile</p>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">{user.name || "EasyProperty User"}</h1>
            <p className="mt-2 inline-flex items-center gap-2 text-emerald-50/90"><Mail className="h-4 w-4" /> {user.email}</p>
            <p className="mt-3 inline-flex rounded-full bg-white/10 px-4 py-2 text-sm font-bold ring-1 ring-white/20">{capabilityText}</p>
          </div>
        </div>
      </section>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-xl">Edit Profile</CardTitle>
          <p className="text-sm text-muted-foreground">Update your name and profile photo. Email cannot be changed here for security.</p>
        </CardHeader>
        <CardContent>
          <ProfileEditForm initialName={user.name || ""} initialImage={user.image || ""} />
        </CardContent>
      </Card>

      <div className="grid gap-5 md:grid-cols-3">
        <Card>
          <CardHeader>
            <span className="w-fit rounded-2xl bg-secondary p-3 text-primary ring-1 ring-border"><Heart className="h-6 w-6" /></span>
            <CardTitle className="pt-3 text-xl">Investor Tools</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-6 text-muted-foreground">Saved projects, compare, enquiries, and verified-document checks are inside your dashboard.</p>
            <Link href="/dashboard" className="mt-4 inline-flex items-center gap-2 font-bold text-primary hover:underline">Open Dashboard <ArrowRight className="h-4 w-4" /></Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <span className="w-fit rounded-2xl bg-secondary p-3 text-primary ring-1 ring-border"><Building2 className="h-6 w-6" /></span>
            <CardTitle className="pt-3 text-xl">My Society</CardTitle>
          </CardHeader>
          <CardContent>
            {membership ? (
              <>
                <p className="text-sm leading-6 text-muted-foreground">You are {membership.role === "MANAGER" ? "Manager" : "Staff"} of <strong className="text-foreground">{membership.organization.name}</strong>.</p>
                <Link href="/organizations/projects" className="mt-4 inline-flex items-center gap-2 font-bold text-primary hover:underline">Manage Society <ArrowRight className="h-4 w-4" /></Link>
              </>
            ) : (
              <>
                <p className="text-sm leading-6 text-muted-foreground">Create your society and become its manager. Your investor access will stay.</p>
                <Link href="/organizations/new" className="mt-4 inline-flex items-center gap-2 font-bold text-primary hover:underline">Create Society <ArrowRight className="h-4 w-4" /></Link>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <span className="w-fit rounded-2xl bg-secondary p-3 text-primary ring-1 ring-border">{isAdmin ? <ShieldCheck className="h-6 w-6" /> : <UserRound className="h-6 w-6" />}</span>
            <CardTitle className="pt-3 text-xl">{isAdmin ? "Platform Admin" : "Account"}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm leading-6 text-muted-foreground">{isAdmin ? "Review documents and moderate the platform from admin area." : "One account for buying, selling, investing, and society management."}</p>
            <Link href={isAdmin ? "/admin" : "/projects"} className="mt-4 inline-flex items-center gap-2 font-bold text-primary hover:underline">{isAdmin ? "Open Admin" : "Browse Projects"} <ArrowRight className="h-4 w-4" /></Link>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}