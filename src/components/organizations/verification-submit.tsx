"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload, Loader2, CheckCircle, AlertCircle, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DocumentFile {
  id: string;
  file: File;
  name: string;
  preview: string;
}

export function VerificationSubmit({ organizationId }: { organizationId: string }) {
  const [documents, setDocuments] = useState<DocumentFile[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const handleFiles = (files: File[]) => {
    const validTypes = ["application/pdf", "image/jpeg", "image/png", "image/webp"];
    const maxSize = 10 * 1024 * 1024; // 10MB

    files.forEach(file => {
      if (!validTypes.includes(file.type)) {
        setMessage({ type: "error", text: `${file.name}: Only PDF, JPEG, PNG, and WebP files are allowed` });
        return;
      }
      if (file.size > maxSize) {
        setMessage({ type: "error", text: `${file.name}: File size must be less than 10MB` });
        return;
      }

      const id = crypto.randomUUID();
      const preview = file.type.startsWith("image/") ? URL.createObjectURL(file) : "";

      setDocuments(prev => [...prev, { id, file, name: file.name, preview }]);
    });
  };

  const removeDocument = (id: string) => {
    setDocuments(prev => prev.filter(doc => doc.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (documents.length === 0) {
      setMessage({ type: "error", text: "Please upload at least one document" });
      return;
    }

    setIsSubmitting(true);
    setMessage(null);

    try {
      // For MVP, we'll simulate file upload
      // In production, upload to S3 and get URLs
      const uploadedDocs = documents.map(doc => ({
        name: doc.name,
        // Simulated URL (real file storage comes later). Must be a full URL,
        // otherwise the API validation rejects it.
        fileUrl: `${window.location.origin}/uploads/${encodeURIComponent(doc.file.name)}`,
        fileType: doc.file.type,
        fileSize: doc.file.size,
      }));

      const res = await fetch(`/api/organizations/${organizationId}/verify`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documents: uploadedDocs }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to submit verification");
      }

      setMessage({ type: "success", text: "Verification submitted successfully! Our team will review your documents." });
      setDocuments([]);
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to submit verification" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getFileIcon = (type: string) => {
    if (type === "application/pdf") return (
      <svg className="h-8 w-8 text-destructive" fill="currentColor" viewBox="0 0 24 24">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm0 16H6V6h8v2a2 2 0 0 0 2 2v6h2v2H6v2h12v-2h2V8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6z" />
        <path fill="#fff" d="M9 10h6v2H9zm0 3h6v2H9zm0 3h4v2H9z" />
      </svg>
    );
    return (
      <svg className="h-8 w-8 text-primary" fill="currentColor" viewBox="0 0 24 24">
        <path d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2z" />
        <path d="M17 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z" />
        <path d="M12 17a5 5 0 0 1-5-5V8a1 1 0 0 1 2 0v4a3 3 0 0 0 3 3h.01" />
      </svg>
    );
  };

  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <CardTitle>Submit Verification Documents</CardTitle>
      </CardHeader>
      <CardContent>
        {message && (
          <Alert className="mb-4" variant={message.type === "success" ? "success" : "destructive"}>
            {message.type === "success" ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
            <AlertDescription>{message.text}</AlertDescription>
          </Alert>
        )}

        <form id="verification-form" onSubmit={handleSubmit}>
          <div
            className={cn(
              "relative border-2 border-dashed rounded-lg p-8 text-center transition-colors",
              dragActive ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
            )}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              type="file"
              id="documents"
              multiple
              accept=".pdf,.jpeg,.jpg,.png,.webp"
              onChange={handleFileSelect}
              className="sr-only"
              disabled={isSubmitting}
            />
            <label htmlFor="documents" className="cursor-pointer">
              <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-lg font-medium text-foreground mb-1">
                Drag & drop documents here, or click to browse
              </p>
              <p className="text-sm text-muted-foreground">
                PDF, JPEG, PNG, WebP • Max 10MB each
              </p>
            </label>
          </div>

          {documents.length > 0 && (
            <div className="mt-6 space-y-3">
              <h4 className="font-medium text-foreground">Selected Documents ({documents.length})</h4>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {documents.map(doc => (
                  <div key={doc.id} className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg border border-border">
                    <div className="flex-shrink-0">{getFileIcon(doc.file.type)}</div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{doc.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {(doc.file.size / 1024 / 1024).toFixed(2)} MB • {doc.file.type}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeDocument(doc.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors p-1"
                      aria-label="Remove document"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 p-4 bg-muted/30 rounded-lg border border-border">
            <h4 className="font-medium text-foreground mb-2">Required Documents</h4>
            <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
              <li>No Objection Certificate (NOC) from relevant authority</li>
              <li>Approved layout plan</li>
              <li>Registration/Incorporation certificate</li>
              <li>Ownership documents</li>
            </ul>
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex justify-end">
        <Button type="submit" form="verification-form" disabled={isSubmitting || documents.length === 0} className="w-auto">
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Submitting...
            </>
          ) : (
            "Submit for Verification"
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}