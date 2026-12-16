"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import Link from "next/link";
import { ArrowLeft, Upload } from "lucide-react";

interface ParsedPlot {
  plotNumber: string;
  size?: string;
  price?: number;
}

export default function BulkImportPage({ params }: { params: Promise<{ id: string }> }) {
  const [projectId, setProjectId] = useState<string | null>(null);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [parsedData, setParsedData] = useState<ParsedPlot[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<{ count: number } | null>(null);

  useEffect(() => {
    params.then((p) => setProjectId(p.id));
  }, [params]);

  // Parse CSV text
  function parseCSV(text: string): ParsedPlot[] {
    const lines = text.trim().split("\n");
    const headers = lines[0].split(",").map((h) => h.trim());
    const rows = lines.slice(1).map((line) => {
      const values = line.split(",").map((v) => v.trim());
      const obj: Record<string, string> = {};
      headers.forEach((h, i) => (obj[h] = values[i]));
      return {
        plotNumber: obj.plotNumber || obj["plot number"] || obj["Plot #"] || "",
        size: obj.size || obj["Size"] || undefined,
        price: obj.price ? Number(obj.price) : undefined,
      };
    });
    return rows.filter((r) => r.plotNumber);
  }

  // Handle file upload
  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = reader.result as string;
        const parsed = parseCSV(text);
        if (parsed.length === 0) throw new Error("No valid rows found");
        setParsedData(parsed);
        setStep(2);
        setError(null);
      } catch {
        setError("Invalid CSV format. Ensure headers: plotNumber, size, price");
      }
    };
    reader.readAsText(file);
  }

  // Commit import
  async function handleCommit() {
    if (!projectId || parsedData.length === 0) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/projects/${projectId}/plots/bulk`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsedData),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.detail || err.error || "Import failed");
      }
      const data = await res.json();
      setSummary({ count: data.count });
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <Link
        href={`/dashboard/organizations/projects/${projectId ?? ""}/plots`}
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Plot Inventory
      </Link>

      <h1 className="text-3xl font-bold mb-6">Bulk Import Plots</h1>

      {/* Step 1: Upload */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 1: Upload CSV</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              CSV format: <code>plotNumber,size,price</code>
            </p>
            <Input type="file" accept=".csv" onChange={handleFile} />
            {error && <p className="text-destructive text-sm">{error}</p>}
          </CardContent>
        </Card>
      )}

      {/* Step 2: Preview */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Step 2: Preview ({parsedData.length} rows)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Plot #</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {parsedData.slice(0, 20).map((row, i) => (
                  <TableRow key={i}>
                    <TableCell>{row.plotNumber}</TableCell>
                    <TableCell>{row.size || "—"}</TableCell>
                    <TableCell>{row.price || "—"}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {parsedData.length > 20 && (
              <p className="text-sm text-muted-foreground">
                Showing first 20 of {parsedData.length} rows...
              </p>
            )}
            <div className="flex gap-4">
              <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
              <Button onClick={handleCommit} disabled={loading}>
                <Upload className="h-4 w-4 mr-2" />
                {loading ? "Importing..." : `Commit ${parsedData.length} Plots`}
              </Button>
            </div>
            {error && <p className="text-destructive text-sm">{error}</p>}
          </CardContent>
        </Card>
      )}

      {/* Step 3: Done */}
      {step === 3 && summary && (
        <Card>
          <CardHeader>
            <CardTitle>Step 3: Complete</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-lg font-semibold text-success">
              Successfully imported {summary.count} plots!
            </p>
            <Link href={`/dashboard/organizations/projects/${projectId}/plots`}>
              <Button>Back to Plot Inventory</Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}