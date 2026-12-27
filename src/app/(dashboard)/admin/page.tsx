import Link from "next/link";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Users, Building2, Activity } from "lucide-react";
import { getCurrentUser } from "@/lib/auth-utils";

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login?next=/admin");
  }

  if (user.role !== "PLATFORM_ADMIN") {
    redirect("/dashboard");
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Platform administration overview
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Organizations</CardTitle>
            <Badge variant="outline" className="h-9 w-9">
              <Building2 className="h-4 w-4" />
            </Badge>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">—</p>
            <p className="text-xs text-muted-foreground">Coming in Week 15</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Badge variant="outline" className="h-9 w-9">
              <Users className="h-4 w-4" />
            </Badge>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">—</p>
            <p className="text-xs text-muted-foreground">Coming in Week 15</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
            <Badge variant="outline" className="h-9 w-9">
              <Shield className="h-4 w-4" />
            </Badge>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">—</p>
            <p className="text-xs text-muted-foreground">Coming in Week 15</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
            <Badge variant="outline" className="h-9 w-9">
              <Activity className="h-4 w-4" />
            </Badge>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">—</p>
            <p className="text-xs text-muted-foreground">Coming in Week 15</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Platform Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-foreground">Admin Dashboard</p>
              <p className="text-xs text-muted-foreground">
                Full admin features coming in Week 15
              </p>
            </div>
            <Badge variant="secondary">Active</Badge>
          </div>
        </CardContent>
      </Card>

      <div className="mt-8 flex items-center gap-4 text-muted-foreground">
        <p>Need to manage projects?</p>
        <Link
          href="/organizations/projects"
          className="text-primary hover:underline font-medium"
        >
          Go to Project Management
        </Link>
      </div>

      <div className="mt-4 flex items-center gap-4 text-muted-foreground">
        <p>Documents waiting for review?</p>
        <Link
          href="/admin/documents"
          className="text-primary hover:underline font-medium"
        >
          Go to Document Review Queue
        </Link>
      </div>
    </div>
  );
}