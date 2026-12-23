"use client";

import { useState, useEffect } from "react";
import {
  Users,
  Shield,
  KeyRound,
  Ban,
  CheckCircle2,
  Search,
  Loader2,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RoleGuard } from "@/components/role-guard";
import { AddUserDialog } from "@/components/add-user-dialog";
import { useAuthStore } from "@/lib/stores/auth-store";
import { toast } from "sonner";
import { errorMessage } from "@/lib/errors";
import { STRONG_PASSWORD, PASSWORD_HINT } from "@/lib/validation";
import api from "@/lib/api";
import type { User } from "@/lib/types";

interface AdminUser extends User {
  createdAt: string;
}

export default function AdminPanelPage() {
  return (
    <RoleGuard allowedRoles={["ADMIN"]}>
      <AdminPanelContent />
    </RoleGuard>
  );
}

function AdminPanelContent() {
  const currentUserId = useAuthStore((s) => s.user?.id);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [passwordDialog, setPasswordDialog] = useState<{ open: boolean; user: AdminUser | null }>({
    open: false,
    user: null,
  });
  const [newPassword, setNewPassword] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchUsers = async () => {
    try {
      const res = await api.get<{ data: AdminUser[] }>("/users/admin/all");
      setUsers(res.data.data ?? []);
    } catch {
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleActive = async (userId: string) => {
    setActionLoading(userId);
    try {
      await api.patch(`/users/${userId}/toggle-active`);
      await fetchUsers();
    } catch (err) {
      toast.error(errorMessage(err, "Failed to update user status"));
    } finally {
      setActionLoading(null);
    }
  };

  const handleResetPassword = async () => {
    if (!passwordDialog.user || !newPassword) return;
    if (!STRONG_PASSWORD.test(newPassword)) {
      toast.error(PASSWORD_HINT);
      return;
    }
    setActionLoading(passwordDialog.user.id);
    try {
      await api.patch(`/users/${passwordDialog.user.id}/reset-password`, {
        newPassword,
      });
      toast.success("Password reset");
      setPasswordDialog({ open: false, user: null });
      setNewPassword("");
    } catch (err) {
      toast.error(errorMessage(err, "Failed to reset password"));
    } finally {
      setActionLoading(null);
    }
  };

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.role.toLowerCase().includes(search.toLowerCase())
  );

  const roleBadgeVariant = (role: string) => {
    switch (role) {
      case "ADMIN":
        return "default";
      case "DOCTOR":
        return "secondary";
      case "RECEPTIONIST":
        return "outline";
      default:
        return "outline";
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            Admin Panel
          </h1>
          <p className="text-muted-foreground">
            Manage all users, reset passwords, and control access.
          </p>
        </div>
        <AddUserDialog onCreated={fetchUsers} />
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Users</p>
                <p className="mt-1 text-2xl font-bold">{users.length}</p>
              </div>
              <div className="rounded-lg bg-primary/10 p-2.5">
                <Users className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Users</p>
                <p className="mt-1 text-2xl font-bold text-green-600">
                  {users.filter((u) => u.isActive).length}
                </p>
              </div>
              <div className="rounded-lg bg-green-500/10 p-2.5">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Blocked Users</p>
                <p className="mt-1 text-2xl font-bold text-red-600">
                  {users.filter((u) => !u.isActive).length}
                </p>
              </div>
              <div className="rounded-lg bg-red-500/10 p-2.5">
                <Ban className="h-5 w-5 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="h-5 w-5" />
              All Users
            </CardTitle>
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, or role..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <Users className="mb-2 h-8 w-8 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">No users found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left text-muted-foreground">
                    <th className="pb-3 pr-4 font-medium">Name</th>
                    <th className="pb-3 pr-4 font-medium">Email</th>
                    <th className="pb-3 pr-4 font-medium">Role</th>
                    <th className="pb-3 pr-4 font-medium">Department</th>
                    <th className="pb-3 pr-4 font-medium">Status</th>
                    <th className="pb-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr
                      key={u.id}
                      className="border-b border-border/50 transition-colors hover:bg-muted/50"
                    >
                      <td className="py-3 pr-4 font-medium">{u.name}</td>
                      <td className="py-3 pr-4 text-muted-foreground">
                        {u.email}
                      </td>
                      <td className="py-3 pr-4">
                        <Badge variant={roleBadgeVariant(u.role) as any}>
                          {u.role}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4 text-muted-foreground">
                        {u.department?.name ?? "—"}
                      </td>
                      <td className="py-3 pr-4">
                        {u.isActive ? (
                          <Badge
                            variant="outline"
                            className="border-green-500/30 bg-green-500/10 text-green-600"
                          >
                            Active
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="border-red-500/30 bg-red-500/10 text-red-600"
                          >
                            Blocked
                          </Badge>
                        )}
                      </td>
                      <td className="py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setPasswordDialog({ open: true, user: u })
                            }
                          >
                            <KeyRound className="mr-1 h-3.5 w-3.5" />
                            Reset
                          </Button>
                          <Button
                            variant={u.isActive ? "destructive" : "default"}
                            size="sm"
                            onClick={() => handleToggleActive(u.id)}
                            disabled={actionLoading === u.id || u.id === currentUserId}
                          >
                            {actionLoading === u.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : u.isActive ? (
                              <>
                                <Ban className="mr-1 h-3.5 w-3.5" />
                                Block
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="mr-1 h-3.5 w-3.5" />
                                Unblock
                              </>
                            )}
                          </Button>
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

      {/* Reset Password Dialog */}
      <Dialog
        open={passwordDialog.open}
        onOpenChange={(open) => {
          setPasswordDialog({ open, user: open ? passwordDialog.user : null });
          if (!open) setNewPassword("");
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset Password</DialogTitle>
            <DialogDescription>
              Set a new password for{" "}
              <span className="font-medium text-foreground">
                {passwordDialog.user?.name}
              </span>{" "}
              ({passwordDialog.user?.email})
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input
                id="new-password"
                type="password"
                placeholder="Enter new password..."
                aria-describedby="password-hint"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Min 8 characters, 1 uppercase, 1 lowercase, 1 number, 1 symbol.
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setPasswordDialog({ open: false, user: null });
                setNewPassword("");
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleResetPassword}
              disabled={
                !newPassword ||
                !STRONG_PASSWORD.test(newPassword) ||
                actionLoading === passwordDialog.user?.id
              }
            >
              {actionLoading === passwordDialog.user?.id ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <KeyRound className="mr-2 h-4 w-4" />
              )}
              Reset Password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
