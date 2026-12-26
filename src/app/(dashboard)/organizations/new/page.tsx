"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, AlertCircle, CheckCircle } from "lucide-react";

function slugFromName(name: string) {
    return name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 50);
}

export default function NewOrganizationPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [isChecking, setIsChecking] = useState(true);
    const [existingOrgName, setExistingOrgName] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [slugTouched, setSlugTouched] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        slug: "",
        type: "SOCIETY" as "SOCIETY" | "DEVELOPER",
        description: "",
        city: "",
        address: "",
        contactEmail: "",
        contactPhone: "",
        website: "",
    });

    // If the user already has an organization, do not create a second one.
    useEffect(() => {
        fetch("/api/organizations/mine")
            .then((res) => res.json())
            .then((data) => {
                if (data.organization) setExistingOrgName(data.organization.name);
            })
            .catch(() => { })
            .finally(() => setIsChecking(false));
    }, []);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setFormData((prev) => {
            const next = { ...prev, [name]: value };
            if (name === "name" && !slugTouched) next.slug = slugFromName(value);
            return next;
        });
        if (name === "slug") setSlugTouched(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        try {
            const payload = {
                name: formData.name.trim(),
                slug: formData.slug.trim(),
                type: formData.type,
                city: formData.city.trim(),
                contactEmail: formData.contactEmail.trim(),
                description: formData.description.trim() || undefined,
                address: formData.address.trim() || undefined,
                contactPhone: formData.contactPhone.trim() || undefined,
                website: formData.website.trim() || undefined,
            };

            const res = await fetch("/api/organizations", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });
            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.detail || "Failed to create organization");
            }

            // Organization created and you are its MANAGER. Go to settings.
            router.push("/organizations/settings");
            router.refresh();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to create organization");
        } finally {
            setIsLoading(false);
        }
    };

    if (isChecking) {
        return (
            <div className="max-w-4xl mx-auto py-8 px-4 flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (existingOrgName) {
        return (
            <div className="max-w-4xl mx-auto py-8 px-4">
                <h1 className="text-3xl font-bold text-foreground mb-2">Create Organization</h1>
                <Alert className="mb-6" variant="success">
                    <CheckCircle className="h-4 w-4" />
                    <AlertDescription>
                        You already have an organization: <strong>{existingOrgName}</strong>. You do not
                        need a second one.
                    </AlertDescription>
                </Alert>
                <div className="flex gap-3">
                    <Link href="/organizations/settings">
                        <Button>Go to Organization Settings</Button>
                    </Link>
                    <Link href="/organizations/projects">
                        <Button variant="outline">Go to My Projects</Button>
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto py-8 px-4">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-foreground mb-2">Create Organization</h1>
                <p className="text-muted-foreground">
                    Create your society or developer organization. You will become its manager, then you
                    can create projects.
                </p>
            </div>

            {error && (
                <Alert className="mb-6" variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                </Alert>
            )}

            <Card>
                <CardHeader>
                    <CardTitle>Organization Information</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid gap-6 sm:grid-cols-2">
                            <FormField label="Organization Name" required>
                                <Input
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="e.g., Bahria Town"
                                    required
                                />
                            </FormField>
                            <FormField label="Slug (URL)" required>
                                <Input
                                    name="slug"
                                    value={formData.slug}
                                    onChange={handleChange}
                                    placeholder="e.g., bahria-town"
                                    required
                                />
                                <p className="text-xs text-muted-foreground">
                                    Small letters, numbers and hyphens only. This becomes your public page address.
                                </p>
                            </FormField>
                            <FormField label="Type" required>
                                <select
                                    name="type"
                                    value={formData.type}
                                    onChange={handleChange}
                                    className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <option value="SOCIETY">Society</option>
                                    <option value="DEVELOPER">Developer</option>
                                </select>
                            </FormField>
                            <FormField label="City" required>
                                <Input
                                    name="city"
                                    value={formData.city}
                                    onChange={handleChange}
                                    placeholder="Enter city"
                                    required
                                />
                            </FormField>
                            <FormField label="Contact Email" required>
                                <Input
                                    name="contactEmail"
                                    type="email"
                                    value={formData.contactEmail}
                                    onChange={handleChange}
                                    placeholder="contact@example.com"
                                    required
                                />
                            </FormField>
                            <FormField label="Contact Phone">
                                <Input
                                    name="contactPhone"
                                    value={formData.contactPhone}
                                    onChange={handleChange}
                                    placeholder="+92 XXX XXXXXXX"
                                />
                            </FormField>
                            <FormField label="Address">
                                <Input
                                    name="address"
                                    value={formData.address}
                                    onChange={handleChange}
                                    placeholder="Enter full address"
                                />
                            </FormField>
                            <FormField label="Website">
                                <Input
                                    name="website"
                                    value={formData.website}
                                    onChange={handleChange}
                                    placeholder="https://example.com"
                                />
                            </FormField>
                        </div>
                        <FormField label="Description">
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={4}
                                className="w-full h-24 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                                placeholder="Describe your organization..."
                            />
                        </FormField>
                        <Button type="submit" disabled={isLoading}>
                            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Organization"}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
