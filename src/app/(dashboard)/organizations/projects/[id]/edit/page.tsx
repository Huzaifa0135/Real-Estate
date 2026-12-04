"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, ArrowLeft, AlertCircle, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const projectSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters").max(200),
  description: z.string().max(5000).optional(),
  city: z.string().min(2, "City is required").max(100),
  area: z.string().max(100).optional(),
  address: z.string().max(500).optional(),
  projectType: z.enum(["RESIDENTIAL", "COMMERCIAL", "MIXED"]),
  priceFrom: z.coerce.number().positive("Price must be positive").optional(),
  priceTo: z.coerce.number().positive("Price must be positive").optional(),
  informationSource: z.string().min(2, "Information source is required").max(500),
  launchDate: z.string().optional(),
  completionDate: z.string().optional(),
  installmentAvailable: z.boolean(),
}).refine((data) => {
  if (data.priceFrom && data.priceTo) {
    return data.priceFrom <= data.priceTo;
  }
  return true;
}, {
  message: "Price from must be less than or equal to price to",
  path: ["priceTo"],
});

type ProjectFormData = z.infer<typeof projectSchema>;

interface ProjectData {
  id: string;
  title: string;
  description: string | null;
  city: string;
  area: string | null;
  address: string | null;
  projectType: string;
  priceFrom: number | null;
  priceTo: number | null;
  informationSource: string;
  launchDate: string | null;
  completionDate: string | null;
  installmentAvailable: boolean;
  status: string;
}

export default function EditProjectPage() {
  const router = useRouter();
  const params = useParams();
  const projectId = params.id as string;
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [project, setProject] = useState<ProjectData | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProjectFormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(projectSchema) as any,
    defaultValues: {
      projectType: "RESIDENTIAL",
      installmentAvailable: false,
    },
  });

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const res = await fetch(`/api/projects/${projectId}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "Failed to fetch project");
        setProject(data);
        reset({
          title: data.title,
          description: data.description || "",
          city: data.city,
          area: data.area || "",
          address: data.address || "",
          projectType: data.projectType,
          priceFrom: data.priceFrom,
          priceTo: data.priceTo,
          informationSource: data.informationSource,
          launchDate: data.launchDate ? data.launchDate.split("T")[0] : "",
          completionDate: data.completionDate ? data.completionDate.split("T")[0] : "",
          installmentAvailable: data.installmentAvailable,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load project");
      } finally {
        setIsLoading(false);
      }
    };
    fetchProject();
  }, [projectId, reset]);

  const onSubmit = async (data: ProjectFormData) => {
    setIsSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const submitData = {
        ...data,
        priceFrom: data.priceFrom || undefined,
        priceTo: data.priceTo || undefined,
        launchDate: data.launchDate || undefined,
        completionDate: data.completionDate || undefined,
      };

      const res = await fetch(`/api/projects/${projectId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.detail || "Failed to update project");
      }

      setSuccess("Project updated successfully");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update project");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStatusChange = async (newStatus: string) => {
    if (!project) return;
    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/projects/${projectId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to update status");
      setSuccess(`Status changed to ${newStatus.replace(/_/g, " ")}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusOptions = (currentStatus: string) => {
    const transitions: Record<string, string[]> = {
      DRAFT: ["PENDING_REVIEW"],
      PENDING_REVIEW: ["PUBLISHED", "REJECTED", "DRAFT"],
      PUBLISHED: ["EXPIRED", "SOLD"],
      REJECTED: ["DRAFT"],
      EXPIRED: ["DRAFT"],
      SOLD: [],
    };
    return transitions[currentStatus] || [];
  };

  const STATUS_LABELS: Record<string, string> = {
    DRAFT: "Draft",
    PENDING_REVIEW: "Pending Review",
    PUBLISHED: "Published",
    REJECTED: "Rejected",
    EXPIRED: "Expired",
    SOLD: "Sold",
  };

  const STATUS_COLORS: Record<string, string> = {
    DRAFT: "bg-muted text-muted-foreground",
    PENDING_REVIEW: "bg-warning/10 text-warning",
    PUBLISHED: "bg-success/10 text-success",
    REJECTED: "bg-destructive/10 text-destructive",
    EXPIRED: "bg-muted text-muted-foreground",
    SOLD: "bg-primary/10 text-primary",
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto py-8 px-4">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-3xl mx-auto py-8 px-4 text-center">
        <p className="text-destructive">Project not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="mb-6">
        <Link href="/dashboard/organizations/projects" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Edit Project</h1>
            <p className="text-muted-foreground">Update project details</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge className={STATUS_COLORS[project.status] || "bg-muted text-muted-foreground"}>
              {STATUS_LABELS[project.status] || project.status}
            </Badge>
            {getStatusOptions(project.status).length > 0 && (
              <Select
                value={project.status}
                onValueChange={handleStatusChange}
                disabled={isSubmitting}
              >
                <SelectTrigger className="w-[160px]">
                  <SelectValue placeholder="Change Status" />
                </SelectTrigger>
                <SelectContent>
                  {getStatusOptions(project.status).map((status) => (
                    <SelectItem key={status} value={status}>
                      {STATUS_LABELS[status] || status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg flex items-center gap-2 text-destructive">
          <AlertCircle className="h-4 w-4" />
          {error}
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 bg-success/10 border border-success/20 rounded-lg flex items-center gap-2 text-success">
          <CheckCircle className="h-4 w-4" />
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormField label="Project Title" required>
              <Input
                {...register("title")}
                placeholder="e.g., Bahria Town Phase 8"
                error={errors.title?.message}
              />
            </FormField>

            <FormField label="Description">
              <Textarea
                {...register("description")}
                rows={4}
                placeholder="Describe the project..."
              />
            </FormField>

            <FormField label="Project Type" required>
              <Select {...register("projectType")}>
                <SelectTrigger>
                  <SelectValue placeholder="Select project type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="RESIDENTIAL">Residential</SelectItem>
                  <SelectItem value="COMMERCIAL">Commercial</SelectItem>
                  <SelectItem value="MIXED">Mixed Use</SelectItem>
                </SelectContent>
              </Select>
            </FormField>

            <FormField label="Information Source" required>
              <Input
                {...register("informationSource")}
                placeholder="e.g., Official society website, NOC document, Developer press release"
                error={errors.informationSource?.message}
              />
            </FormField>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Location</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <FormField label="City" required>
              <Input
                {...register("city")}
                placeholder="e.g., Karachi, Lahore, Islamabad"
                error={errors.city?.message}
              />
            </FormField>

            <FormField label="Area/Neighborhood">
              <Input
                {...register("area")}
                placeholder="e.g., DHA Phase 5, Bahria Town"
              />
            </FormField>

            <FormField label="Address">
              <Textarea
                {...register("address")}
                rows={3}
                placeholder="Full address of the project"
              />
            </FormField>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pricing</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <FormField label="Price From (PKR)">
                <Input
                  type="number"
                  {...register("priceFrom")}
                  placeholder="e.g., 5000000"
                  error={errors.priceFrom?.message}
                />
              </FormField>
              <FormField label="Price To (PKR)">
                <Input
                  type="number"
                  {...register("priceTo")}
                  placeholder="e.g., 15000000"
                  error={errors.priceTo?.message}
                />
              </FormField>
            </div>

            <FormField label="Launch Date">
              <Input
                type="date"
                {...register("launchDate")}
              />
            </FormField>

            <FormField label="Completion Date">
              <Input
                type="date"
                {...register("completionDate")}
              />
            </FormField>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="installmentAvailable"
                {...register("installmentAvailable")}
                className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
              />
              <label htmlFor="installmentAvailable" className="text-sm text-foreground">
                Installment plan available
              </label>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Link href="/dashboard/organizations/projects">
            <Button type="button" variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Saving...
              </>
            ) : (
              "Save Changes"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}