"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { FormField } from "@/components/ui/form-field";
import { Plus, Loader2, Mail, UserX, Shield, AlertCircle, CheckCircle } from "lucide-react";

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

interface Props {
  members: Member[];
  currentUserId: string;
  currentUserRole: "MANAGER" | "STAFF";
  onInvite: (email: string, role: "MANAGER" | "STAFF") => Promise<void>;
  onUpdateRole: (userId: string, role: "MANAGER" | "STAFF") => Promise<void>;
  onRemove: (userId: string) => Promise<void>;
}

export function MemberManagement({ members, currentUserId, currentUserRole, onInvite, onUpdateRole, onRemove }: Props) {
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"MANAGER" | "STAFF">("STAFF");
  const [isInviting, setIsInviting] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [pendingActions, setPendingActions] = useState<Record<string, boolean>>({});
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  
  const isManager = currentUserRole === "MANAGER";
  
  const managerCount = members.filter(m => m.role === "MANAGER").length;
  
  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError(null);
    
    if (!inviteEmail.trim()) {
      setInviteError("Email is required");
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(inviteEmail)) {
      setInviteError("Invalid email address");
      return;
    }
    
    setIsInviting(true);
    
    try {
      await onInvite(inviteEmail, inviteRole);
      setMessage({ type: "success", text: "Invitation sent successfully" });
      setIsInviteOpen(false);
      setInviteEmail("");
    } catch (error) {
      setInviteError(error instanceof Error ? error.message : "Failed to send invitation");
    } finally {
      setIsInviting(false);
    }
  };
  
  const handleUpdateRole = async (userId: string, newRole: "MANAGER" | "STAFF") => {
    setPendingActions(prev => ({ ...prev, [userId]: true }));
    
    try {
      await onUpdateRole(userId, newRole);
      setMessage({ type: "success", text: `Role updated to ${newRole}` });
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to update role" });
    } finally {
      setPendingActions(prev => ({ ...prev, [userId]: false }));
    }
  };
  
  const handleRemove = async (userId: string) => {
    if (!confirm("Are you sure you want to remove this member?")) return;
    
    setPendingActions(prev => ({ ...prev, [userId]: true }));
    
    try {
      await onRemove(userId);
      setMessage({ type: "success", text: "Member removed successfully" });
    } catch (error) {
      setMessage({ type: "error", text: error instanceof Error ? error.message : "Failed to remove member" });
    } finally {
      setPendingActions(prev => ({ ...prev, [userId]: false }));
    }
  };
  
  const canManageMember = (member: Member) => {
    if (!isManager) return false;
    if (member.userId === currentUserId) return false; // Can't manage yourself
    if (member.role === "MANAGER" && managerCount <= 1) return false; // Can't demote/remove last manager
    return true;
  };
  
  return (
    <Card>
      <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <CardTitle>Team Members</CardTitle>
        {isManager && (
          <Dialog open={isInviteOpen} onOpenChange={setIsInviteOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Invite Member
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Invite Team Member</DialogTitle>
                <DialogDescription>
                  Enter the email address of the person you want to invite. They will receive an email with instructions to join.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleInvite}>
                {inviteError && (
                  <Alert variant="destructive" className="mb-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>{inviteError}</AlertDescription>
                  </Alert>
                )}
                <FormField label="Email Address" required>
                  <Input
                    type="email"
                    value={inviteEmail}
                    onChange={e => setInviteEmail(e.target.value)}
                    placeholder="colleague@example.com"
                    disabled={isInviting}
                  />
                </FormField>
                <FormField label="Role" required>
                  <select
                    value={inviteRole}
                    onChange={e => setInviteRole(e.target.value as "MANAGER" | "STAFF")}
                    className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    disabled={isInviting}
                  >
                    <option value="STAFF">Staff</option>
                    <option value="MANAGER">Manager</option>
                  </select>
                </FormField>
                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsInviteOpen(false)} disabled={isInviting}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={isInviting}>
                    {isInviting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Sending...
                      </>
                    ) : (
                      "Send Invitation"
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </CardHeader>
      
      <CardContent>
        {message && (
          <Alert className="mb-4" variant={message.type === "success" ? "success" : "destructive"}>
            {message.type === "success" ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
            <AlertDescription>{message.text}</AlertDescription>
          </Alert>
        )}
        
        {members.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Mail className="h-12 w-12 mx-auto mb-3 text-muted-foreground/50" />
            <p className="text-lg font-medium text-foreground">No team members yet</p>
            <p>Invite your first team member to get started</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 font-medium text-muted-foreground">Member</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Role</th>
                  <th className="text-left p-4 font-medium text-muted-foreground">Joined</th>
                  <th className="text-right p-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {members.map(member => (
                  <tr key={member.id} className="border-b border-border/50 last:border-0">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          {member.user.image ? (
                            <Image
                              src={member.user.image}
                              alt=""
                              width={40}
                              height={40}
                              className="w-10 h-10 rounded-full"
                            />
                          ) : (
                            <span className="text-primary font-medium">
                              {(member.user.name?.[0] || member.user.email[0])?.toUpperCase()}
                            </span>
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{member.user.name || "Unnamed"}</p>
                          <p className="text-sm text-muted-foreground">{member.user.email}</p>
                        </div>
                        {member.userId === currentUserId && (
                          <Badge variant="secondary" className="ml-2">You</Badge>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge variant={member.role === "MANAGER" ? "default" : "secondary"}>
                        {member.role === "MANAGER" ? <Shield className="h-3 w-3 mr-1" /> : <UserX className="h-3 w-3 mr-1" />}
                        {member.role}
                      </Badge>
                    </td>
                    <td className="p-4 text-sm text-muted-foreground">
                      {new Date(member.createdAt).toLocaleDateString()}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {canManageMember(member) && member.role === "STAFF" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleUpdateRole(member.userId, "MANAGER")}
                            disabled={pendingActions[member.userId]}
                          >
                            Make Manager
                          </Button>
                        )}
                        {canManageMember(member) && member.role === "MANAGER" && managerCount > 1 && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleUpdateRole(member.userId, "STAFF")}
                            disabled={pendingActions[member.userId]}
                          >
                            Make Staff
                          </Button>
                        )}
                        {canManageMember(member) && (
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleRemove(member.userId)}
                            disabled={pendingActions[member.userId]}
                          >
                            <UserX className="h-4 w-4" />
                          </Button>
                        )}
                        {!canManageMember(member) && (
                          <Badge variant="outline" className="text-xs">
                            Protected
                          </Badge>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}