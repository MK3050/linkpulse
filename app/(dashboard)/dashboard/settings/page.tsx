"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { User, Mail, Lock, ShieldAlert, LogOut, Trash2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { updateProfileSchema, changePasswordSchema, UpdateProfileInput, ChangePasswordInput } from "@/validators/user.schema";

export default function SettingsPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);

  const profileForm = useForm<UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
  });

  const passwordForm = useForm<ChangePasswordInput>({
    resolver: zodResolver(changePasswordSchema),
  });

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.data.user) {
          profileForm.setValue("name", json.data.user.name);
          profileForm.setValue("email", json.data.user.email);
        }
      });
  }, [profileForm]);

  const onUpdateProfile = async (data: UpdateProfileInput) => {
    setProfileLoading(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Profile update failed");

      toast("Profile details updated successfully", "success");
    } catch (err: any) {
      toast(err.message || "Failed to update profile", "error");
    } finally {
      setProfileLoading(false);
    }
  };

  const onChangePassword = async (data: ChangePasswordInput) => {
    setPasswordLoading(true);
    try {
      const res = await fetch("/api/user/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Password change failed");

      toast("Password changed successfully", "success");
      passwordForm.reset();
    } catch (err: any) {
      toast(err.message || "Failed to change password", "error");
    } finally {
      setPasswordLoading(false);
    }
  };

  const onDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deletePassword) return;
    if (!confirm("WARNING: Are you sure you want to permanently delete your account and all shortened links? This action CANNOT be undone.")) return;

    setDeleteLoading(true);
    try {
      const res = await fetch("/api/user/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: deletePassword }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error || "Account deletion failed");

      toast("Account deleted permanently", "info");
      router.push("/");
      router.refresh();
    } catch (err: any) {
      toast(err.message || "Account deletion failed", "error");
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight">Account Settings</h1>
        <p className="text-xs text-slate-400 mt-1">Manage your profile credentials, password, and security preferences</p>
      </div>

      {/* Profile Card */}
      <Card>
        <CardHeader>
          <CardTitle>Profile Details</CardTitle>
          <CardDescription>Update your personal information and contact email</CardDescription>
        </CardHeader>
        <form onSubmit={profileForm.handleSubmit(onUpdateProfile)} className="space-y-4 mt-2">
          <Input
            label="Full Name"
            icon={<User className="w-4 h-4" />}
            error={profileForm.formState.errors.name?.message}
            {...profileForm.register("name")}
          />
          <Input
            label="Email Address"
            type="email"
            icon={<Mail className="w-4 h-4" />}
            error={profileForm.formState.errors.email?.message}
            {...profileForm.register("email")}
          />
          <div className="flex justify-end">
            <Button type="submit" isLoading={profileLoading}>Save Profile</Button>
          </div>
        </form>
      </Card>

      {/* Change Password Card */}
      <Card>
        <CardHeader>
          <CardTitle>Security & Password</CardTitle>
          <CardDescription>Update your account password</CardDescription>
        </CardHeader>
        <form onSubmit={passwordForm.handleSubmit(onChangePassword)} className="space-y-4 mt-2">
          <Input
            label="Current Password"
            type="password"
            icon={<Lock className="w-4 h-4" />}
            error={passwordForm.formState.errors.currentPassword?.message}
            {...passwordForm.register("currentPassword")}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="New Password"
              type="password"
              icon={<Lock className="w-4 h-4" />}
              error={passwordForm.formState.errors.newPassword?.message}
              {...passwordForm.register("newPassword")}
            />
            <Input
              label="Confirm New Password"
              type="password"
              icon={<Lock className="w-4 h-4" />}
              error={passwordForm.formState.errors.confirmPassword?.message}
              {...passwordForm.register("confirmPassword")}
            />
          </div>
          <div className="flex justify-end">
            <Button type="submit" isLoading={passwordLoading}>Change Password</Button>
          </div>
        </form>
      </Card>

      {/* Danger Zone */}
      <Card className="border-red-500/30 bg-red-500/5">
        <CardHeader>
          <CardTitle className="text-red-400 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5" />
            <span>Danger Zone</span>
          </CardTitle>
          <CardDescription className="text-red-300/80">
            Permanently delete your user profile, custom short links, and visitor logs
          </CardDescription>
        </CardHeader>
        <form onSubmit={onDeleteAccount} className="space-y-4 mt-2">
          <Input
            label="Enter Password to Confirm Deletion"
            type="password"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            placeholder="Enter password..."
            icon={<Lock className="w-4 h-4" />}
          />
          <div className="flex justify-end">
            <Button type="submit" variant="danger" isLoading={deleteLoading} disabled={!deletePassword}>
              <Trash2 className="w-4 h-4 mr-1.5" />
              <span>Delete My Account Permanently</span>
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
