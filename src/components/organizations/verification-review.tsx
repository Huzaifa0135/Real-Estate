"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { CheckCircle, AlertCircle, Loader2, FileText, Eye, Download } from "lucide-react";

interface VerificationDocument {
  id: string;
  name: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  createdAt: string;
}

interface OrganizationVerification {
  id: string;
  name: string;
  verificationStatus: "PENDING" | "APPROVED" | "REJECTED" | "EXPIRED";
  verificationExpiresAt?: string;
  verificationDocuments: VerificationDocument[];
}

interface Props {
  organization: OrganizationVerification;
  onReview: (action: "APPROVE" | "REJECT", notes?: string, expiresInDays?: number) => Promise<void>;
}

export function VerificationReview({ organization, onReview }: Props) {
  const [action, setAction] = useState<"APPROVE" | "REJECT">("APPROVE");
  const [notes, setNotes] = useState("");
  const [expiresInDays, setExpiresInDays] = useState(365);
  const [isProcessing, setIsProcessing] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  
  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "success" | "outline"> = {
      PENDING: "secondary",
      APPROVED: "success",
      REJECTED: "destructive",
      EXPIRED: "destructive",
    };
    return (
      <Badge variant={variants[status] || "default"} className="text-capitalize">
        {status.toLowerCase()}
      </Badge>
    );
  };
  
  const getFileIcon = (type: string) => {
    if (type === "application/pdf") return (
      <FileText className="h-5 w-5 text-destructive" />
    );
    return <FileText className="h-5 w-5 text-primary" />;
  };
  
  const handleReview = async () => {
    if (action === "REJECT" && !notes.trim()) {
      setMessage({ type: "error", text: "Rejection reason is required" });
      return;
    }
    
    setIsProcessing(true);
    setMessage(null);
    
    try {
      await onReview(action, notes || undefined, action === "APPROVE" ? expiresInDays : undefined);
      setMessage({ type: "success", text: `Verification ${action.toLowerCase()}d successfully` });
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : `Failed to ${action.toLowerCase()} verification` });
    } finally {
      setIsProcessing(false);
    }
  };
  
  return (
    <Card className="max-w-4xl">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <CardTitle className="text-2xl">{organization.name}</CardTitle>
          <div className="flex items-center gap-3 mt-2">
            {getStatusBadge(organization.verificationStatus)}
            {organization.verificationExpiresAt && (
              <span className="text-sm text-muted-foreground">
                Expires: {new Date(organization.verificationExpiresAt).toLocaleDateString()}
              </span>
            )}
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        {message && (
          <Alert className="mb-4" variant={message.type === "success" ? "success" : "destructive"}>
            {message.type === "success" ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
            <AlertDescription>{message.text}</AlertDescription>
          </Alert>
        )}
        
        {/* Documents Section */}
        <div className="mb-6">
          <h3 className="font-semibold text-foreground mb-4">Submitted Documents ({organization.verificationDocuments.length})</h3>
          
          {organization.verificationDocuments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <FileText className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
              <p>No documents submitted</p>
            </div>
          ) : (
            <div className="space-y-3">
              {organization.verificationDocuments.map(doc => (
                <div key={doc.id} className="flex items-center gap-4 p-4 bg-muted/50 rounded-lg border border-border">
                  <div className="flex-shrink-0">{getFileIcon(doc.fileType)}</div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground">{doc.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {(doc.fileSize / 1024 / 1024).toFixed(2)} MB • {doc.fileType} • {new Date(doc.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" onClick={() => window.open(doc.fileUrl, "_blank")}>
                      <Eye className="h-4 w-4 mr-1" /> View
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => window.open(doc.fileUrl, "_blank")}>
                      <Download className="h-4 w-4 mr-1" /> Download
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        {/* Review Action Section */}
        <div className="p-4 bg-muted/30 rounded-lg border border-border">
          <h3 className="font-semibold text-foreground mb-4">Review Action</h3>
          
          <div className="flex flex-wrap gap-4 mb-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="action"
                value="APPROVE"
                checked={action === "APPROVE"}
                onChange={() => setAction("APPROVE")}
                className="h-4 w-4 text-primary border-border focus:ring-primary"
              />
              <span className="font-medium text-foreground">Approve</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="action"
                value="REJECT"
                checked={action === "REJECT"}
                onChange={() => setAction("REJECT")}
                className="h-4 w-4 text-destructive border-border focus:ring-destructive"
              />
              <span className="font-medium text-foreground">Reject</span>
            </label>
          </div>
          
          {action === "APPROVE" && (
            <FormField label="Verification Validity (days)" required>
              <Input
                type="number"
                value={expiresInDays}
                onChange={e => setExpiresInDays(Number(e.target.value))}
                min={30}
                max={1095}
                className="w-32"
              />
            </FormField>
          )}
          
          {action === "REJECT" && (
            <FormField label="Rejection Reason" required>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                rows={3}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                placeholder="Explain why the verification is being rejected..."
              />
            </FormField>
          )}
        </div>
      </CardContent>
      
      <CardFooter className="flex justify-end gap-3">
        <Button variant="outline" onClick={() => {}} disabled={isProcessing}>
          Cancel
        </Button>
        <Button
          variant={action === "APPROVE" ? "default" : "destructive"}
          onClick={handleReview}
          disabled={isProcessing}
        >
          {isProcessing ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Processing...
            </>
          ) : (
            action === "APPROVE" ? "Approve Verification" : "Reject Verification"
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}