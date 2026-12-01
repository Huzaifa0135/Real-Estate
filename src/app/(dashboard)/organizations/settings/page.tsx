"use client";

import { useState } from "react";
import Image from "next/image";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Upload, Loader2, CheckCircle, AlertCircle } from "lucide-react";

interface OrganizationData {
  id: string;
  name: string;
  slug: string;
  type: "SOCIETY" | "DEVELOPER";
  description?: string;
  city: string;
  address?: string;
  contactEmail: string;
  contactPhone?: string;
  website?: string;
  logoUrl?: string;
  verificationStatus: string;
  verificationExpiresAt?: string;
}

export default function OrganizationSettingsPage() {
  const [activeTab, setActiveTab] = useState("branding");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  
  // In a real app, this would come from server-side props or a query
  const [orgData, setOrgData] = useState<OrganizationData>({
    id: "",
    name: "",
    slug: "",
    type: "SOCIETY",
    description: "",
    city: "",
    address: "",
    contactEmail: "",
    contactPhone: "",
    website: "",
    logoUrl: "",
    verificationStatus: "PENDING",
  });
  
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
  
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  
  // Fetch organization data on mount
  // In a real app, this would be done server-side
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        setMessage({ type: "error", text: "File size must be less than 10MB" });
        return;
      }
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setMessage({ type: "error", text: "Only JPEG, PNG, and WebP images are allowed" });
        return;
      }
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage(null);
    
    try {
      const formDataToSubmit = new FormData();
      Object.entries(formData).forEach(([key, value]) => {
        formDataToSubmit.append(key, value);
      });
      if (logoFile) {
        formDataToSubmit.append("logo", logoFile);
      }
      
      const res = await fetch(`/api/organizations/${orgData.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.detail || "Failed to update organization");
      }
      
      setMessage({ type: "success", text: "Settings saved successfully" });
      setOrgData(prev => ({ ...prev, ...formData, logoUrl: logoPreview || prev.logoUrl }));
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to save settings" });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleLogoUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!logoFile) return;
    
    setIsLoading(true);
    setMessage(null);
    
    try {
      const formData = new FormData();
      formData.append("file", logoFile);
      
      // In a real app, this would upload to S3 or similar
      // For MVP, we'll simulate a successful upload
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const logoUrl = `/uploads/${logoFile.name}`; // Simulated URL
      setOrgData(prev => ({ ...prev, logoUrl }));
      setMessage({ type: "success", text: "Logo uploaded successfully" });
    } catch {
      setMessage({ type: "error", text: "Failed to upload logo" });
    } finally {
      setIsLoading(false);
    }
  };
  
  const tabs = [
    { id: "branding", label: "Branding", icon: <Upload className="h-4 w-4" /> },
    { id: "contact", label: "Contact", icon: <Upload className="h-4 w-4" /> },
    { id: "preferences", label: "Preferences", icon: <Upload className="h-4 w-4" /> },
  ];
  
  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Organization Settings</h1>
        <p className="text-muted-foreground">Manage your organization&apos;s profile, branding, and preferences</p>
      </div>
      
      {/* Verification Status Banner */}
      {orgData.verificationStatus !== "APPROVED" && (
        <Alert className="mb-6" variant={orgData.verificationStatus === "PENDING" ? "default" : "destructive"}>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Verification Status: </strong>
            {orgData.verificationStatus === "PENDING" && "Your organization is pending verification. Submit documents to get verified."}
            {orgData.verificationStatus === "REJECTED" && "Your verification was rejected. Please review and resubmit."}
            {orgData.verificationStatus === "EXPIRED" && "Your verification has expired. Please renew to maintain verified status."}
          </AlertDescription>
        </Alert>
      )}
      
      {orgData.verificationStatus === "APPROVED" && (
        <Alert className="mb-6" variant="success">
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Verified Organization</strong> - Your organization is verified and trusted on EasyProperty.
            {orgData.verificationExpiresAt && ` Expires on ${new Date(orgData.verificationExpiresAt).toLocaleDateString()}`}
          </AlertDescription>
        </Alert>
      )}
      
      {message && (
        <Alert className="mb-6" variant={message.type === "success" ? "success" : "destructive"}>
          {message.type === "success" ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          <AlertDescription>{message.text}</AlertDescription>
        </Alert>
      )}
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          {tabs.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id} className="gap-2">
              {tab.icon} {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
        
        {/* Branding Tab */}
        <TabsContent value="branding" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Brand Identity</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogoUpload} className="space-y-6">
                <div className="flex items-center gap-6">
                  <div className="relative">
                    {logoPreview || orgData.logoUrl ? (
                      <Image
                        src={logoPreview || orgData.logoUrl!}
                        alt="Logo preview"
                        width={100}
                        height={100}
                        className="rounded-lg border border-border object-cover"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-lg border border-dashed border-border flex items-center justify-center bg-muted">
                        <Upload className="h-10 w-10 text-muted-foreground" />
                      </div>
                    )}
                    <label htmlFor="logo-upload" className="absolute bottom-0 right-0 bg-primary text-primary-foreground p-2 rounded-full cursor-pointer hover:bg-primary/90 transition-colors">
                      <Upload className="h-4 w-4" />
                      <input
                        id="logo-upload"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleLogoChange}
                        className="sr-only"
                      />
                    </label>
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Organization Logo</p>
                    <p className="text-sm text-muted-foreground">JPEG, PNG, or WebP. Max 10MB. Recommended: 200x200px</p>
                    {logoFile && (
                      <Button type="submit" disabled={isLoading} className="mt-2">
                        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Upload Logo"}
                      </Button>
                    )}
                  </div>
                </div>
              </form>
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
                    <p className="text-xs text-muted-foreground">Slug cannot be changed after creation</p>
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
        
        {/* Contact Tab */}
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
        
        {/* Preferences Tab */}
        <TabsContent value="preferences" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Preferences</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">Public Profile Visibility</p>
                  <p className="text-sm text-muted-foreground">Allow your organization to appear in public directory</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-muted peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-checked:bg-primary rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                </label>
              </div>
              <div className="border-t border-border pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">Email Notifications</p>
                    <p className="text-sm text-muted-foreground">Receive email updates about projects and enquiries</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-muted peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-checked:bg-primary rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                  </label>
                </div>
              </div>
              <div className="border-t border-border pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-foreground">Enquiry Routing</p>
                    <p className="text-sm text-muted-foreground">Automatically assign enquiries to team members</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-muted peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-checked:bg-primary rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                  </label>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}