import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Home, MapPin, Building, MessageCircle } from "lucide-react";

export default function InvestorDashboardPage() {
  return (
    <div className="max-w-7xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground">Welcome Investor</h1>
        <p className="text-muted-foreground">
          Your saved projects and enquiries will appear here.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saved Projects</CardTitle>
            <Badge variant="outline" className="h-9 w-9">
              <Home className="h-4 w-4" />
            </Badge>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">0</p>
            <p className="text-xs text-muted-foreground">No saved projects yet</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Enquiries</CardTitle>
            <Badge variant="outline" className="h-9 w-9">
              <MessageCircle className="h-4 w-4" />
            </Badge>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">0</p>
            <p className="text-xs text-muted-foreground">No enquiries yet</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Projects Viewed</CardTitle>
            <Badge variant="outline" className="h-9 w-9">
              <Building className="h-4 w-4" />
            </Badge>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">0</p>
            <p className="text-xs text-muted-foreground">Recently viewed</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saved Searches</CardTitle>
            <Badge variant="outline" className="h-9 w-9">
              <MapPin className="h-4 w-4" />
            </Badge>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">0</p>
            <p className="text-xs text-muted-foreground">No saved searches</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          <Link
            href="/"
            className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted transition-colors"
          >
            <div>
              <h3 className="font-medium text-foreground">Browse Projects</h3>
              <p className="text-sm text-muted-foreground">Explore available housing projects</p>
            </div>
            <Home className="h-5 w-5 text-muted-foreground" />
          </Link>
          <Link
            href="/dashboard/organizations/projects"
            className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted transition-colors"
          >
            <div>
              <h3 className="font-medium text-foreground">View All Projects</h3>
              <p className="text-sm text-muted-foreground">See all projects in the directory</p>
            </div>
            <Building className="h-5 w-5 text-muted-foreground" />
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}