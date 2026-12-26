"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { MemberManagement } from "@/components/organizations/member-management";
import { VerificationSubmit } from "@/components/organizations/verification-submit";
import { Loader2, CheckCircle, AlertCircle } from "lucide-react";

interface OrganizationData {
  id: string;
  name: string;
  slug: string;
  type: "SOCIETY" | "DEVELOPER";
  description?: string | null;
  city: string;
  address?: string | null;
  contactEmail: string;
  contactPhone?: string | null;
  website?: string | null;
  logoUrl?: string | null;
  verificationStatus: string;
  verificationExpiresAt?: string | null;
}

interface Member {
  id: string;
  userId: string;
  role: "MANAGER" | "STAFF";
  createdAt: string;
  user: {
    id: string;
    name: string | null;
    email: string;
    image: string | null;
  };
}

export default function OrganizationSettingsPage() {
  const [activeTab, setActiveTab] = useState("branding");
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [orgData, setOrgData] = useState<OrganizationData | null>(null);
  const [currentUserId, setCurrentUserId] = useState("");
  const [currentUserRole, setCurrentUserRole] = useState<"MANAGER" | "STAFF">("STAFF");
  const [members, setMembers] = useState<Member[]>([]);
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

  const fetchMembers = useCallback(async (organizationId: string) => {
    const res = await fetch(`/api/organizations/${organizationId}/members`);
    if (res.ok) setMembers(await res.json());
  }, []);

  // Load my organization when the page opens.
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/organizations/mine");
        const data = await res.json();
        if (!res.ok) throw new Error(data.detail || "Failed to load organization");
        setCurrentUserId(data.user?.id ?? "");
        if (data.organization) {
          const org = data.organization as OrganizationData;
          setOrgData(org);
          setCurrentUserRole(data.membership?.role ?? "STAFF");
          setFormData({
            name: org.name ?? "",
            slug: org.slug ?? "",
            type: org.type ?? "SOCIETY",
            description: org.description ?? "",
            city: org.city ?? "",
            address: org.address ?? "",
            contactEmail: org.contactEmail ?? "",
            contactPhone: org.contactPhone ?? "",
            website: org.website ?? "",
          });
          fetchMembers(org.id);
        }
      } catch (error) {
        setMessage({
          type: "error",
          text: error instanceof Error ? error.message : "Failed to load organization",
        });
      } finally {
        setIsFetching(false);
      }
    })();
  }, [fetchMembers]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orgData) return;
    setIsLoading(true);
    setMessage(null);

    try {
      // Slug cannot be changed, so we do not send it.
      const { slug: _slug, ...payload } = formData;
      const res = await fetch(`/api/organizations/${orgData.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to update organization");

      setOrgData(data);
      setMessage({ type: "success", text: "Settings saved successfully" });
    } catch (error) {
      setMessage({
        type: "error",
        text: error instanceof Error ? error.message : "Failed to save settings",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInvite = async (email: string, role: "MANAGER" | "STAFF") => {
    if (!orgData) return;
    const res = await fetch(`/api/organizations/${orgData.id}/members/invite`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, role }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || "Failed to send invitation");
    await fetchMembers(orgData.id);
  };

  const handleUpdateRole = async (userId: string, role: "MANAGER" | "STAFF") => {
    if (!orgData) return;
    const res = await fetch(`/api/organizations/${orgData.id}/members/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || "Failed to update role");
    await fetchMembers(orgData.id);
  };

  const handleRemove = async (userId: string) => {
    if (!orgData) return;
    const res = await fetch(`/api/organizations/${orgData.id}/members/${userId}`, {
      method: "DELETE",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.detail || "Failed to remove member");
    await fetchMembers(orgData.id);
  };

  if (isFetching) {
    return (
      <div className="max-w-4xl mx-auto py-8 px-4 flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // No organization yet: show the create button instead of an empty form.
  if (!orgData) {
    return (
      <div className="max-w-4xl mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold text-foreground mb-2">Organization Settings</h1>
        <p className="text-muted-foreground mb-6">
          You do not have an organization yet. Create one first, then you can manage its
          settings, members and verification here.
        </p>
        {message && (
          <Alert className="mb-6" variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{message.text}</AlertDescription>
          </Alert>
        )}
        <Link href="/organizations/new">
          <Button>Create Organization</Button>
        </Link>
      </div>
    );
  }

  const tabs = [
    { id: "branding", label: "Branding" },
    { id: "contact", label: "Contact" },
    { id: "members", label: "Members" },
    { id: "verification", label: "Verification" },
  ];

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Organization Settings</h1>
        <p className="text-muted-foreground">
          Manage your organization&apos;s profile, branding, and preferences
        </p>
      </div>

      {orgData.verificationStatus !== "APPROVED" && (
        <Alert
          className="mb-6"
          variant={orgData.verificationStatus === "PENDING" ? "default" : "destructive"}
        >
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Verification Status: </strong>
            {orgData.verificationStatus === "PENDING" &&
              "Your organization is pending verification. Submit documents in the Verification tab to get verified."}
            {orgData.verificationStatus === "REJECTED" &&
              "Your verification was rejected. Please review and resubmit in the Verification tab."}
            {orgData.verificationStatus === "EXPIRED" &&
              "Your verification has expired. Please renew in the Verification tab."}
          </AlertDescription>
        </Alert>
      )}

      {orgData.verificationStatus === "APPROVED" && (
        <Alert className="mb-6" variant="success">
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Verified Organization</strong> - Your organization is verified and trusted
            on EasyProperty.
            {orgData.verificationExpiresAt &&
              ` Expires on ${new Date(orgData.verificationExpiresAt).toLocaleDateString()}`}
          </AlertDescription>
        </Alert>
      )}

      {message && (
        <Alert className="mb-6" variant={message.type === "success" ? "success" : "destructive"}>
          {message.type === "success" ? (
            <CheckCircle className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          <AlertDescription>{message.text}</AlertDescription>
        </Alert>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="branding" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Brand Identity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-6">
                {orgData.logoUrl ? (
                  <Image
                    src={orgData.logoUrl}
                    alt="Organization logo"
                    width={100}
                    height={100}
                    className="rounded-lg border border-border object-cover"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-lg border border-dashed border-border flex items-center justify-center bg-muted">
                    <span className="text-sm text-muted-foreground">No logo</span>
                  </div>
                )}
                <div>
                  <p className="font-medium text-foreground">Organization Logo</p>
                  <p className="text-sm text-muted-foreground">
                    Logo upload is not ready yet. It will come with real file storage later.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid gap-6 sm:grid-cols-2">
                  <FormField label="Organization Name" required>
                    <Input
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter organization name"
                    />
                  </FormField>
                  <FormField label="Slug (URL)" required>
                    <Input
                      name="slug"
                      value={formData.slug}
                      onChange={handleInputChange}
                      placeholder="e.g., bahria-town"
                      disabled
                    />
                    <p className="text-xs text-muted-foreground">
                      Slug cannot be changed after creation
                    </p>
                  </FormField>
                  <FormField label="Type" required>
                    <select
                      name="type"
                      value={formData.type}
                      onChange={handleInputChange}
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
                      onChange={handleInputChange}
                      placeholder="Enter city"
                    />
                  </FormField>
                </div>
                <FormField label="Description">
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full h-24 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none"
                    placeholder="Describe your organization..."
                  />
                </FormField>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Changes"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contact" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid gap-6 sm:grid-cols-2">
                  <FormField label="Address">
                    <Input
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="Enter full address"
                    />
                  </FormField>
                  <FormField label="Contact Email" required>
                    <Input
                      name="contactEmail"
                      type="email"
                      value={formData.contactEmail}
                      onChange={handleInputChange}
                      placeholder="contact@example.com"
                    />
                  </FormField>
                  <FormField label="Contact Phone">
                    <Input
                      name="contactPhone"
                      value={formData.contactPhone}
                      onChange={handleInputChange}
                      placeholder="+92 XXX XXXXXXX"
                    />
                  </FormField>
                  <FormField label="Website">
                    <Input
                      name="website"
                      value={formData.website}
                      onChange={handleInputChange}
                      placeholder="https://example.com"
                    />
                  </FormField>
                </div>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Changes"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="members" className="space-y-6">
          <MemberManagement
            members={members}
            currentUserId={currentUserId}
            currentUserRole={currentUserRole}
            onInvite={handleInvite}
            onUpdateRole={handleUpdateRole}
            onRemove={handleRemove}
          />
          <p className="text-sm text-muted-foreground">
            Note: invitation email is not ready yet. The invitation is saved in the system,
            but no email is sent for now.
          </p>
        </TabsContent>

        <TabsContent value="verification" className="space-y-6">
          {orgData.verificationStatus === "APPROVED" ? (
            <Alert variant="success">
              <CheckCircle className="h-4 w-4" />
              <AlertDescription>
                Your organization is already verified. No need to submit again.
              </AlertDescription>
            </Alert>
          ) : (
            <VerificationSubmit organizationId={orgData.id} />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}