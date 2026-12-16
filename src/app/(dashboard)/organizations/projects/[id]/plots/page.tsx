"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Plus, CalendarClock, Upload } from "lucide-react";
import { PlotHeatmap } from "@/components/plots/PlotHeatmap";

const STATUS_COLORS: Record<string, string> = {
  AVAILABLE: "bg-success/10 text-success",
  RESERVED: "bg-warning/10 text-warning",
  SOLD: "bg-destructive/10 text-destructive",
  HOLD: "bg-muted text-muted-foreground",
  BOOKED: "bg-primary/10 text-primary",
  UNDER_DISPUTE: "bg-foreground/10 text-foreground",
};

interface Plot {
  id: string;
  plotNumber: string;
  size: string | null;
  price: number | null;
  status: string;
}

export default function ProjectPlotsPage({ params }: { params: Promise<{ id: string }> }) {
  const [plots, setPlots] = useState<Plot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string>("AVAILABLE");

  // 1. Params resolve
  useEffect(() => {
    async function resolveParams() {
      const resolved = await params;
      setProjectId(resolved.id);
    }
    resolveParams();
  }, [params]);

  // 2. Fetch plots
  useEffect(() => {
    if (!projectId) return;
    async function fetchPlots() {
      try {
        const res = await fetch(`/api/projects/${projectId}/plots`);
        if (!res.ok) throw new Error("Failed to load plots");
        const data = await res.json();

        const formatted: Plot[] = data.map((p: Plot & { price: unknown }) => ({
          ...p,
          price:
            typeof p.price === "object" && p.price !== null && "toNumber" in (p.price as object)
              ? (p.price as { toNumber: () => number }).toNumber()
              : Number(p.price) || null,
        }));

        setPlots(formatted);
      } catch (err) {
        setError("Could not load plots.");
      } finally {
        setLoading(false);
      }
    }
    fetchPlots();
  }, [projectId]);

  // 3. Add Plot
  async function handleAddPlot(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!projectId) return;

    const formData = new FormData(e.currentTarget);
    const plotNumber = formData.get("plotNumber") as string;
    const size = formData.get("size") as string;
    const price = Number(formData.get("price"));

    const res = await fetch(`/api/projects/${projectId}/plots`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plotNumber, size, price, status: selectedStatus }),
    });

    if (res.ok) {
      const newPlot = await res.json();
      setPlots([...plots, newPlot]);
      alert("Plot added successfully!");
      (e.target as HTMLFormElement).reset();
      setSelectedStatus("AVAILABLE");
    } else {
      const err = await res.json();
      alert(err.detail || err.error || "Failed to add plot");
    }
  }

  // 4. Status Change
  async function handleStatusChange(plotId: string, newStatus: string) {
    if (!projectId) return;
    const res = await fetch(`/api/projects/${projectId}/plots/${plotId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });

    if (res.ok) {
      setPlots(plots.map((p) => (p.id === plotId ? { ...p, status: newStatus } : p)));
      alert("Status updated!");
    } else {
      const err = await res.json();
      alert(err.detail || "Failed to update status");
    }
  }

  // 5. Reserve Plot
  async function handleReserve(plotId: string) {
    if (!projectId) return;
    const res = await fetch(`/api/projects/${projectId}/plots/${plotId}/reserve`, {
      method: "POST",
    });
    if (res.ok) {
      setPlots(plots.map((p) => (p.id === plotId ? { ...p, status: "RESERVED" } : p)));
      alert("Plot reserved for 48 hours!");
    } else {
      const err = await res.json();
      alert(err.detail || err.error || "Failed to reserve");
    }
  }

  // 6. Release Plot
  async function handleRelease(plotId: string) {
    if (!projectId) return;
    const res = await fetch(`/api/projects/${projectId}/plots/${plotId}/release`, {
      method: "POST",
    });
    if (res.ok) {
      setPlots(plots.map((p) => (p.id === plotId ? { ...p, status: "AVAILABLE" } : p)));
      alert("Plot released!");
    } else {
      const err = await res.json();
      alert(err.detail || err.error || "Failed to release");
    }
  }

  const formatPrice = (price: number | null) => {
    if (!price) return "—";
    return `PKR ${price.toLocaleString()}`;
  };

  if (loading) return <div className="p-8 text-center">Loading plots...</div>;
  if (error) return <div className="p-8 text-center text-destructive">{error}</div>;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Plot Inventory</h1>
          <p className="text-muted-foreground">Manage plots for this project</p>
        </div>
        {projectId && (
          <div className="flex items-center gap-2">
            <Link href={`/dashboard/organizations/projects/${projectId}/plots/bulk-import`}>
              <Button variant="outline">
                <Upload className="h-4 w-4 mr-2" /> Bulk Import
              </Button>
            </Link>
            <Link href={`/dashboard/organizations/projects/${projectId}/reservations`}>
              <Button variant="outline">
                <CalendarClock className="h-4 w-4 mr-2" /> Reservation Manager
              </Button>
            </Link>
          </div>
        )}
      </div>

      <div className="grid gap-6 mb-8">
        <Card>
          <CardHeader>
            <CardTitle>Add New Plot</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAddPlot} className="grid gap-4 sm:grid-cols-5 items-end">
              <Input name="plotNumber" placeholder="Plot #" required />
              <Input name="size" placeholder="Size (e.g. 5 Marla)" />
              <Input type="number" name="price" placeholder="Price (PKR)" step="0.01" />
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="AVAILABLE">Available</SelectItem>
                  <SelectItem value="RESERVED">Reserved</SelectItem>
                  <SelectItem value="BOOKED">Booked</SelectItem>
                  <SelectItem value="SOLD">Sold</SelectItem>
                  <SelectItem value="HOLD">Hold</SelectItem>
                  <SelectItem value="UNDER_DISPUTE">Under Dispute</SelectItem>
                </SelectContent>
              </Select>
              <Button type="submit" className="w-full">
                <Plus className="h-4 w-4 mr-2" /> Add
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Plots ({plots.length})</CardTitle>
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
                      <TableCell>{formatPrice(plot.price)}</TableCell>
                      <TableCell>
                        <Badge className={STATUS_COLORS[plot.status] || "bg-muted text-muted-foreground"}>
                          {plot.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {plot.status === "AVAILABLE" && (
                            <Button size="sm" onClick={() => handleReserve(plot.id)}>
                              Reserve
                            </Button>
                          )}
                          {plot.status === "RESERVED" && (
                            <Button size="sm" variant="outline" onClick={() => handleRelease(plot.id)}>
                              Release
                            </Button>
                          )}
                          <div className="w-32">
                            <Select
                              value={plot.status}
                              onValueChange={(value) => handleStatusChange(plot.id, value)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={plot.status} />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="AVAILABLE">Available</SelectItem>
                                <SelectItem value="RESERVED">Reserved</SelectItem>
                                <SelectItem value="BOOKED">Booked</SelectItem>
                                <SelectItem value="SOLD">Sold</SelectItem>
                                <SelectItem value="HOLD">Hold</SelectItem>
                                <SelectItem value="UNDER_DISPUTE">Under Dispute</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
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

      {/* Heatmap Section */}
      {projectId && (
        <div className="mb-8">
          <PlotHeatmap projectId={projectId} />
        </div>
      )}
    </div>
  );
}