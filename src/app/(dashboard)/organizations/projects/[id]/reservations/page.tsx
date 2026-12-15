"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { ArrowLeft } from "lucide-react";

interface Plot {
  id: string;
  plotNumber: string;
  size: string | null;
  status: string;
}

export default function ReservationManagerPage({ params }: { params: Promise<{ id: string }> }) {
  const [plots, setPlots] = useState<Plot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [projectId, setProjectId] = useState<string | null>(null);
  const [releasingId, setReleasingId] = useState<string | null>(null);

  // 1. Params ko await karke projectId nikaalein
  useEffect(() => {
    async function resolveParams() {
      const resolved = await params;
      setProjectId(resolved.id);
    }
    resolveParams();
  }, [params]);

  // 2. Saare plots fetch karke RESERVED filter karein
  useEffect(() => {
    if (!projectId) return;
    async function fetchPlots() {
      try {
        const res = await fetch(`/api/projects/${projectId}/plots?limit=100`);
        if (!res.ok) throw new Error("Failed to load plots");
        const data = await res.json();

        const all: Plot[] = Array.isArray(data) ? data : data.data ?? [];
        setPlots(all.filter((p) => p.status === "RESERVED"));
      } catch {
        setError("Could not load reservations.");
      } finally {
        setLoading(false);
      }
    }
    fetchPlots();
  }, [projectId]);

  // 3. Release handler — success par row UI se hata dein
  async function handleRelease(plotId: string) {
    if (!projectId) return;
    setReleasingId(plotId);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${projectId}/plots/${plotId}/release`, {
        method: "POST",
      });

      if (res.ok) {
        setPlots(plots.filter((p) => p.id !== plotId));
      } else {
        const err = await res.json().catch(() => null);
        setError(err?.detail || err?.error || "Failed to release plot");
      }
    } catch {
      setError("Failed to release plot");
    } finally {
      setReleasingId(null);
    }
  }

  if (loading) return <div className="p-8 text-center">Loading reservations...</div>;

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      <Link
        href={`/dashboard/organizations/projects/${projectId ?? ""}/plots`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Plot Inventory
      </Link>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Reservation Manager</h1>
          <p className="text-muted-foreground">Active reservations for this project</p>
        </div>
      </div>

      {error && <p className="text-destructive mb-4">{error}</p>}

      <Card>
        <CardHeader>
          <CardTitle>Reserved Plots ({plots.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Plot Number</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {plots.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                      No reserved plots found.
                    </TableCell>
                  </TableRow>
                ) : (
                  plots.map((plot) => (
                    <TableRow key={plot.id}>
                      <TableCell className="font-medium">{plot.plotNumber}</TableCell>
                      <TableCell>{plot.size || "—"}</TableCell>
                      <TableCell>
                        <Badge className="bg-warning/10 text-warning">{plot.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={releasingId === plot.id}
                          onClick={() => handleRelease(plot.id)}
                        >
                          {releasingId === plot.id ? "Releasing..." : "Release"}
                        </Button>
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
