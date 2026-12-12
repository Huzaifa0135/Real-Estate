import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth-utils";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Plus } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  AVAILABLE: "bg-success/10 text-success",
  RESERVED: "bg-warning/10 text-warning",
  SOLD: "bg-destructive/10 text-destructive",
  HOLD: "bg-muted text-muted-foreground",
};

export default async function ProjectPlotsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = await params;

  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }

  const membership = await prisma.organizationMembership.findFirst({
    where: {
      userId: user.id,
      role: { in: ["MANAGER", "STAFF"] },
    },
    include: {
      organization: true,
    },
  });

  if (!membership) {
    redirect("/login");
  }

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true, title: true, slug: true, organizationId: true },
  });

  if (!project || project.organizationId !== membership.organizationId) {
    redirect("/dashboard/organizations/projects");
  }

  const plots = await prisma.plot.findMany({
    where: { projectId },
    orderBy: { plotNumber: "asc" },
  });

  const formatPrice = (price: number | null) => {
    if (!price) return "—";
    return `PKR ${price.toLocaleString()}`;
  };

  const priceFromNumber = (price: Prisma.Decimal | number | null): number | null => {
    if (price === null || price === undefined) return null;
    if (typeof price === "number") return price;
    return price.toNumber();
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Plot Inventory</h1>
          <p className="text-muted-foreground">{project.title}</p>
        </div>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Add Plot
        </Button>
      </div>

      <div className="grid gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Add New Plot</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <form action="" className="grid gap-4 sm:grid-cols-4 items-end">
              <Input
                name="plotNumber"
                placeholder="Plot #"
                className="w-full"
              />
              <Input
                name="size"
                placeholder="Size"
                className="w-full"
              />
              <Input
                type="number"
                name="price"
                placeholder="Price (PKR)"
                className="w-full"
              />
              <Select defaultValue="AVAILABLE">
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AVAILABLE">Available</SelectItem>
                  <SelectItem value="RESERVED">Reserved</SelectItem>
                  <SelectItem value="SOLD">Sold</SelectItem>
                  <SelectItem value="HOLD">Hold</SelectItem>
                </SelectContent>
              </Select>
              <Button type="submit" className="w-full">
                Add Plot
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Plots</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Plot #</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {plots.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      No plots found. Add your first plot above.
                    </TableCell>
                  </TableRow>
                ) : (
                  plots.map((plot) => (
                    <TableRow key={plot.id}>
                      <TableCell className="font-medium">{plot.plotNumber}</TableCell>
                      <TableCell>{plot.size || "—"}</TableCell>
                      <TableCell>{formatPrice(priceFromNumber(plot.price))}</TableCell>
                      <TableCell>
                        <Badge className={STATUS_COLORS[plot.status] || "bg-muted text-muted-foreground"}>
                          {plot.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="w-48">
                          <Select defaultValue={plot.status}>
                            <SelectTrigger>
                              <SelectValue placeholder={plot.status} />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="AVAILABLE">Available</SelectItem>
                              <SelectItem value="RESERVED">Reserved</SelectItem>
                              <SelectItem value="SOLD">Sold</SelectItem>
                              <SelectItem value="HOLD">Hold</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}