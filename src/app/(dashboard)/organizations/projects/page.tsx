"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableFooter } from "@/components/ui/table";
import { Loader2, Plus, Search, ChevronLeft, ChevronRight } from "lucide-react";

interface Project {
  id: string;
  title: string;
  slug: string;
  city: string;
  priceFrom: number | null;
  priceTo: number | null;
  status: string;
  expiresAt: string;
  _count: {
    plots: number;
    documents: number;
    enquiries: number;
  };
}

interface ErrorResponse {
  detail?: string;
  type?: string;
  title?: string;
  status?: number;
  code?: string;
}

interface ProjectsResponse {
  data: Project[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const STATUS_COLORS: Record<string, string> = {
  DRAFT: "bg-muted text-muted-foreground",
  PENDING_REVIEW: "bg-warning/10 text-warning",
  PUBLISHED: "bg-success/10 text-success",
  REJECTED: "bg-destructive/10 text-destructive",
  EXPIRED: "bg-muted text-muted-foreground",
  SOLD: "bg-primary/10 text-primary",
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [filters, setFilters] = useState({ status: "", city: "", search: "" });
  const [isSubmitting, setIsSubmitting] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
        ...(filters.status && { status: filters.status }),
        ...(filters.city && { city: filters.city }),
        ...(filters.search && { search: filters.search }),
      });
      const res = await fetch(`/api/projects?${params}`);
      const response = await res.json();
      if (!res.ok) throw new Error((response as ErrorResponse).detail || "Failed to fetch projects");
      const data = response as ProjectsResponse;
      setProjects(data.data);
      setPagination(prev => ({ ...prev, total: data.total, totalPages: data.totalPages }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch projects");
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, pagination.limit, filters.status, filters.city, filters.search]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleStatusChange = async (projectId: string, newStatus: string) => {
    setIsSubmitting(projectId);
    try {
      const res = await fetch(`/api/projects/${projectId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to update status");
      fetchProjects();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to update status");
    } finally {
      setIsSubmitting(null);
    }
  };

  const handleDelete = async (projectId: string) => {
    if (!confirm("Are you sure you want to archive this project?")) return;
    setIsSubmitting(projectId);
    try {
      const res = await fetch(`/api/projects/${projectId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Failed to archive project");
      fetchProjects();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to archive project");
    } finally {
      setIsSubmitting(null);
    }
  };

  const formatPrice = (min: number | null, max: number | null) => {
    if (!min && !max) return "—";
    if (min && max) return `PKR ${min.toLocaleString()} - ${max.toLocaleString()}`;
    if (min) return `From PKR ${min.toLocaleString()}`;
    if (max) return `Up to PKR ${max.toLocaleString()}`;
    return "—";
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

  return (
    <div className="max-w-7xl mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Projects</h1>
          <p className="text-muted-foreground">Manage your housing projects</p>
        </div>
        <div className="flex gap-3">
          <Link href="/organizations/new">
            <Button variant="outline">Create Organization</Button>
          </Link>
          <Link href="/organizations/settings">
            <Button variant="outline">Organization Settings</Button>
          </Link>
          <Link href="/organizations/projects/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Project
            </Button>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search projects..."
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value, page: 1 }))}
                className="pl-10"
              />
            </div>
            <Select value={filters.status} onValueChange={(v: string) => setFilters(prev => ({ ...prev, status: v, page: 1 }))}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Statuses</SelectItem>
                <SelectItem value="DRAFT">Draft</SelectItem>
                <SelectItem value="PENDING_REVIEW">Pending Review</SelectItem>
                <SelectItem value="PUBLISHED">Published</SelectItem>
                <SelectItem value="REJECTED">Rejected</SelectItem>
                <SelectItem value="EXPIRED">Expired</SelectItem>
                <SelectItem value="SOLD">Sold</SelectItem>
              </SelectContent>
            </Select>
            <Input
              placeholder="Filter by city"
              value={filters.city}
              onChange={(e) => setFilters(prev => ({ ...prev, city: e.target.value, page: 1 }))}
              className="w-[180px]"
            />
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : error ? (
            <div className="p-6 text-center text-destructive">{error}</div>
          ) : projects.length === 0 ? (
            <div className="p-6 text-center text-muted-foreground">
              <p>No projects found. <Link href="/organizations/projects/new" className="text-primary underline">Create your first project</Link></p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>City</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Expiry</TableHead>
                      <TableHead>Plots</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {projects.map((project) => (
                      <TableRow key={project.id}>
                        <TableCell className="font-medium">{project.title}</TableCell>
                        <TableCell>
                          <Badge className={STATUS_COLORS[project.status] || "bg-muted text-muted-foreground"}>
                            {project.status.replace(/_/g, " ")}
                          </Badge>
                        </TableCell>
                        <TableCell>{project.city}</TableCell>
                        <TableCell>{formatPrice(project.priceFrom, project.priceTo)}</TableCell>
                        <TableCell>{new Date(project.expiresAt).toLocaleDateString()}</TableCell>
                        <TableCell>{project._count.plots}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Link href={`/organizations/projects/${project.id}/edit`}>
                              <Button variant="ghost" size="sm" disabled={isSubmitting === project.id}>
                                Edit
                              </Button>
                            </Link>
                            <Link href={`/organizations/projects/${project.id}/plots`}>
                              <Button variant="ghost" size="sm" disabled={isSubmitting === project.id}>
                                Plots
                              </Button>
                            </Link>
                            <Link href={`/organizations/projects/${project.id}/documents`}>
                              <Button variant="ghost" size="sm" disabled={isSubmitting === project.id}>
                                Documents
                              </Button>
                            </Link>
                            {getStatusOptions(project.status).length > 0 && (
                              <Select value={project.status} onValueChange={(v: string) => handleStatusChange(project.id, v)} disabled={isSubmitting === project.id}>
                                <SelectTrigger className="w-[140px]">
                                  <SelectValue placeholder="Change Status" />
                                </SelectTrigger>
                                <SelectContent>
                                  {getStatusOptions(project.status).map((status) => (
                                    <SelectItem key={status} value={status}>
                                      {status.replace(/_/g, " ")}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                            <Button variant="ghost" size="icon" onClick={() => handleDelete(project.id)} disabled={isSubmitting === project.id} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                              Archive
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                  <TableFooter>
                    <TableRow>
                      <TableCell colSpan={7} className="flex items-center justify-between p-4">
                        <div className="text-sm text-muted-foreground">
                          Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} projects
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="outline" size="sm" onClick={() => setPagination(p => ({ ...p, page: p.page - 1 }))} disabled={pagination.page === 1}>
                            <ChevronLeft className="h-4 w-4" />
                          </Button>
                          <span className="text-sm text-muted-foreground">
                            Page {pagination.page} of {pagination.totalPages}
                          </span>
                          <Button variant="outline" size="sm" onClick={() => setPagination(p => ({ ...p, page: p.page + 1 }))} disabled={pagination.page === pagination.totalPages}>
                            <ChevronRight className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  </TableFooter>
                </Table>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}