"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { Loader2, ArrowLeft } from "lucide-react";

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

export default function NewProjectPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProjectFormData>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(projectSchema) as any,
    defaultValues: {
      projectType: "RESIDENTIAL",
      installmentAvailable: false,
    },
  });

  const onSubmit = async (data: ProjectFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const submitData = {
        ...data,
        priceFrom: data.priceFrom || undefined,
        priceTo: data.priceTo || undefined,
        launchDate: data.launchDate
          ? new Date(data.launchDate).toISOString()
          : undefined,
        completionDate: data.completionDate
          ? new Date(data.completionDate).toISOString()
          : undefined,
      };

      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.detail || "Failed to create project");
      }

      router.push("/organizations/projects");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create project");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto py-8 px-4">
      <div className="mb-6">
        <Link href="/organizations/projects" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>
        <h1 className="text-3xl font-bold text-foreground">Create New Project</h1>
        <p className="text-muted-foreground">Fill in the details to create a new housing project</p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive">
          {error}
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
          <Link href="/organizations/projects">
            <Button type="button" variant="outline">Cancel</Button>
          </Link>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Creating...
              </>
            ) : (
              "Create Project"
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}