"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, Input } from "@/components/ui";
import type { ActionResult } from "@/lib/safe-action";

export interface AccountDetailsFormProps {
  name: string;
  email: string;
  /** Saves the new details; must be an Admin-only server action. */
  onSave: (details: { name: string; email: string }) => Promise<ActionResult<unknown>>;
  /** Shown after a successful save. */
  successText: string;
  onCancel?: () => void;
  /** Called after a successful save (e.g. to show a page-level notice). */
  onSaved?: () => void;
  idPrefix: string;
}

/**
 * Name + email form used by the Admin for their own profile and for editing
 * an Editor's details. Saving is disabled until something has changed.
 */
export const AccountDetailsForm: React.FC<AccountDetailsFormProps> = ({
  name: initialName,
  email: initialEmail,
  onSave,
  successText,
  onCancel,
  onSaved,
  idPrefix,
}) => {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isSaving, startSaving] = useTransition();

  const isChanged =
    name.trim() !== initialName || email.trim().toLowerCase() !== initialEmail.toLowerCase();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    startSaving(async () => {
      const res = await onSave({ name, email });
      if (res.success) {
        setMessage({ type: "success", text: successText });
        onSaved?.();
        router.refresh();
      } else {
        const fieldError = res.fieldErrors && Object.values(res.fieldErrors).flat()[0];
        setMessage({ type: "error", text: fieldError || res.error || "Could not save the changes." });
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4" aria-label="Account details">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Input
          id={`${idPrefix}-name`}
          label="Full name (නම)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          disabled={isSaving}
        />
        <Input
          id={`${idPrefix}-email`}
          label="Email (විද්‍යුත් තැපෑල)"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={isSaving}
        />
      </div>

      {message && (
        <p
          role={message.type === "error" ? "alert" : "status"}
          className={`text-xs font-medium ${
            message.type === "error" ? "text-destructive" : "text-emerald-600 dark:text-emerald-400"
          }`}
        >
          {message.text}
        </p>
      )}

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" size="sm" variant="ghost" onClick={onCancel} disabled={isSaving}>
            Cancel
          </Button>
        )}
        <Button type="submit" size="sm" isLoading={isSaving} disabled={!isChanged}>
          Save changes
        </Button>
      </div>
    </form>
  );
};
