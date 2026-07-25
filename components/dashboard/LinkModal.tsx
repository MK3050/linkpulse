"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link2, Globe, Lock, Calendar, Tag, FileText, AlertCircle } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createLinkSchema, CreateLinkInput } from "@/validators/link.schema";
import { useToast } from "@/components/ui/toast";

interface LinkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editLink?: any;
}

export function LinkModal({ isOpen, onClose, onSuccess, editLink }: LinkModalProps) {
  const { toast } = useToast();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<CreateLinkInput>({
    resolver: zodResolver(createLinkSchema),
  });

  useEffect(() => {
    if (editLink) {
      setValue("originalUrl", editLink.originalUrl || "");
      setValue("customAlias", editLink.customAlias || "");
      setValue("title", editLink.title || "");
      setValue("description", editLink.description || "");
      setValue(
        "expiresAt",
        editLink.expiresAt ? new Date(editLink.expiresAt).toISOString().slice(0, 16) : ""
      );
    } else {
      reset();
    }
  }, [editLink, isOpen, setValue, reset]);

  const onSubmit = async (data: CreateLinkInput) => {
    setLoading(true);
    setError("");

    try {
      const url = editLink ? `/api/links/${editLink.id}` : "/api/links";
      const method = editLink ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save link");
      }

      toast(editLink ? "Link updated successfully" : "Short link created successfully", "success");
      onSuccess();
      onClose();
      reset();
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editLink ? "Edit Short Link" : "Create Short Link"}
      description={editLink ? "Update link details and security settings" : "Generate a new short link with optional custom alias and protection"}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-4">
        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Input
          label="Destination URL *"
          type="url"
          placeholder="https://yourdomain.com/long-page-path"
          icon={<Globe className="w-4 h-4" />}
          error={errors.originalUrl?.message}
          {...register("originalUrl")}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Custom Alias (Optional)"
            placeholder="my-custom-slug"
            icon={<Tag className="w-4 h-4" />}
            error={errors.customAlias?.message}
            {...register("customAlias")}
          />

          <Input
            label="Title (Optional)"
            placeholder="Campaign Name"
            icon={<FileText className="w-4 h-4" />}
            error={errors.title?.message}
            {...register("title")}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Password Protection (Optional)"
            type="password"
            placeholder="••••••••"
            icon={<Lock className="w-4 h-4" />}
            error={errors.password?.message}
            {...register("password")}
          />

          <Input
            label="Expiration Date (Optional)"
            type="datetime-local"
            icon={<Calendar className="w-4 h-4" />}
            error={errors.expiresAt?.message}
            {...register("expiresAt")}
          />
        </div>

        <Input
          label="Description (Optional)"
          placeholder="Notes about this link..."
          error={errors.description?.message}
          {...register("description")}
        />

        <div className="mt-6 flex justify-end gap-3 pt-4 border-t border-slate-800">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={loading}>
            {editLink ? "Save Changes" : "Create Link"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
