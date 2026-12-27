"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { ArrowLeft, FileCheck } from "lucide-react";

interface ReviewDocument {
  id: string;
  title: string;
  type: string;
  status: string;
  createdAt: string;
  project: { id: string; title: string; organization: { name: string } };
  currentVersion: { fileName: string; fileSize: number } | null;
}

export default function AdminDocumentsPage() {
  const [documents, setDocuments] = useState<ReviewDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [reasons, setReasons] = useState<Record<string, string>>({});

  const fetchQueue = useCallback(async () => {
    try {
      const res = await fetch("/api/documents");
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to load review queue");
      setDocuments(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load review queue");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQueue();
  }, [fetchQueue]);

  async function handleReview(id: string, action: "APPROVE" | "REJECT") {
    setError(null);
    setSuccess(null);
    const notes = (reasons[id] ?? "").trim();
    if (action === "REJECT" && !notes) {
      setError("Write a rejection reason first, then click Reject.");
      return;
    }
    try {
      const res = await fetch(`/api/documents/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, notes }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Review failed");
      setSuccess(
        action === "APPROVE" ? "Document verified." : "Document rejected."
      );
      await fetchQueue();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Review failed");
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Document Review Queue</h1>
          <p className="text-sm text-muted-foreground">
            Submitted documents waiting for platform admin review
          </p>
        </div>
        <Button variant="outline" asChild>
          <Link href="/admin">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Admin
          </Link>
        </Button>
      </div>

      {error && (
        <div className="rounded-md border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-md border border-success/50 bg-success/10 p-3 text-sm text-success">
          {success}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileCheck className="h-5 w-5" />
            Waiting for Review ({documents.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading queue...</p>
          ) : documents.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No documents waiting for review.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Document</TableHead>
                  <TableHead>Project / Organization</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Rejection Reason</TableHead>
                  <TableHead className="text-right">Decision</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {documents.map((doc) => (
                  <TableRow key={doc.id}>
                    <TableCell>
                      <div className="font-medium">{doc.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {doc.type.replace("_", " ")}
                        {doc.currentVersion
                          ? ` · ${doc.currentVersion.fileName}`
                          : ""}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>{doc.project.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {doc.project.organization.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge>{doc.status.replace("_", " ")}</Badge>
                    </TableCell>
                    <TableCell>
                      <Input
                        placeholder="Reason if rejecting"
                        value={reasons[doc.id] ?? ""}
                        onChange={(e) =>
                          setReasons((r) => ({ ...r, [doc.id]: e.target.value }))
                        }
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button size="sm" onClick={() => handleReview(doc.id, "APPROVE")}>
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleReview(doc.id, "REJECT")}
                        >
                          Reject
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
