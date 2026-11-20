"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Badge, Button, Dialog, Input, Notification } from "@/components/ui";
import { ROLES, ROLE_LABELS } from "@/constants/roles";
import {
  ALL_EDITOR_PERMISSIONS,
  DEFAULT_EDITOR_PERMISSIONS,
  MAX_EDITORS,
  PERMISSION_LABELS,
  type EditorPermission,
} from "@/constants/permissions";
import {
  createEditorAccount,
  deleteEditorAccount,
  updateEditorAccount,
} from "../actions/userActions";
import type { CmsUser } from "../types";

export interface UserManagementClientProps {
  users: CmsUser[];
  currentUserId: string;
}

type Status = { type: "success" | "error"; text: string } | null;

const togglePermission = (list: EditorPermission[], permission: EditorPermission) =>
  list.includes(permission) ? list.filter((p) => p !== permission) : [...list, permission];

/** Checkbox list of Editor permissions, shared by the create form and each Editor card. */
function PermissionCheckboxes({
  value,
  onToggle,
  disabled,
  readOnly,
  idPrefix,
}: {
  value: EditorPermission[];
  onToggle: (permission: EditorPermission) => void;
  disabled?: boolean;
  /** Show the current permissions without letting them be changed. */
  readOnly?: boolean;
  idPrefix: string;
}) {
  const locked = disabled || readOnly;
  return (
    <fieldset className="space-y-2" disabled={locked}>
      <legend className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
        Permissions (ප්‍රවේශ අවසර)
      </legend>
      {ALL_EDITOR_PERMISSIONS.map((permission) => {
        const info = PERMISSION_LABELS[permission];
        const id = `${idPrefix}-${permission}`;
        return (
          <label
            key={permission}
            htmlFor={id}
            className={`flex items-start gap-3 rounded-md border border-border px-3 py-2 ${
              readOnly ? "cursor-default" : "cursor-pointer hover:bg-secondary/50"
            }`}
          >
            <input
              id={id}
              type="checkbox"
              checked={value.includes(permission)}
              onChange={() => onToggle(permission)}
              className="mt-0.5 rounded border-input text-primary focus:ring-primary disabled:cursor-default"
            />
            <span className="text-sm">
              <span className="font-semibold text-foreground">
                {info.label} <span className="font-normal text-muted-foreground">({info.sinhala})</span>
              </span>
              <span className="block text-xs text-muted-foreground">{info.description}</span>
            </span>
          </label>
        );
      })}
    </fieldset>
  );
}

/**
 * One Editor. Shown read-only until the Admin clicks "Edit", which unlocks
 * the name, email and permission checkboxes; "Save changes" saves them all.
 */
function EditorCard({
  editor,
  onStatus,
  onDeleteRequest,
}: {
  editor: CmsUser;
  onStatus: (status: Status) => void;
  onDeleteRequest: (editor: CmsUser) => void;
}) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(editor.name);
  const [email, setEmail] = useState(editor.email);
  const [permissions, setPermissions] = useState<EditorPermission[]>(editor.permissions);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, startSaving] = useTransition();

  const isChanged =
    name.trim() !== editor.name ||
    email.trim().toLowerCase() !== editor.email.toLowerCase() ||
    permissions.length !== editor.permissions.length ||
    permissions.some((p) => !editor.permissions.includes(p));

  const startEditing = () => {
    setError(null);
    setIsEditing(true);
  };

  const cancel = () => {
    setName(editor.name);
    setEmail(editor.email);
    setPermissions(editor.permissions);
    setError(null);
    setIsEditing(false);
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    startSaving(async () => {
      const res = await updateEditorAccount({ id: editor.id, name, email, permissions });
      if (res.success) {
        onStatus({ type: "success", text: `Changes saved for ${name.trim()}.` });
        setIsEditing(false);
        router.refresh();
      } else {
        const fieldError = res.fieldErrors && Object.values(res.fieldErrors).flat()[0];
        setError(fieldError || res.error || "Could not save the changes.");
      }
    });
  };

  return (
    <li data-testid="editor-card">
      <form
        onSubmit={save}
        aria-label={`Editor account: ${editor.name}`}
        className={`rounded-lg border bg-card p-4 space-y-4 ${
          isEditing ? "border-primary/60 ring-1 ring-primary/30" : "border-border"
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-foreground">{editor.name}</h4>
              <Badge variant="outline">{ROLE_LABELS[editor.role]}</Badge>
              {isEditing && (
                <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                  Editing
                </span>
              )}
            </div>
            <p className="text-xs text-muted-foreground">{editor.email}</p>
          </div>
          <div className="flex gap-2">
            {!isEditing && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={startEditing}
                aria-label={`Edit ${editor.name}`}
              >
                Edit
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              variant="danger"
              onClick={() => onDeleteRequest(editor)}
              disabled={isSaving}
              aria-label={`Delete ${editor.name}`}
            >
              Delete
            </Button>
          </div>
        </div>

        {isEditing && (
          <fieldset className="grid grid-cols-1 sm:grid-cols-2 gap-4" disabled={isSaving}>
            <Input
              id={`${editor.id}-name`}
              label="Full name (නම)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              id={`${editor.id}-email`}
              label="Email (විද්‍යුත් තැපෑල)"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </fieldset>
        )}

        <PermissionCheckboxes
          idPrefix={editor.id}
          value={permissions}
          onToggle={(p) => setPermissions((prev) => togglePermission(prev, p))}
          readOnly={!isEditing}
          disabled={isSaving}
        />

        {!isEditing && (
          <p className="text-xs text-muted-foreground">
            Click Edit to change this Editor&apos;s name, email or permissions.
          </p>
        )}

        {error && (
          <p role="alert" className="text-xs font-medium text-destructive">
            {error}
          </p>
        )}

        {isEditing && (
          <div className="flex items-center justify-end gap-2">
            <Button type="button" size="sm" variant="ghost" onClick={cancel} disabled={isSaving}>
              Cancel
            </Button>
            <Button type="submit" size="sm" isLoading={isSaving} disabled={!isChanged}>
              Save changes
            </Button>
          </div>
        )}
      </form>
    </li>
  );
}

export const UserManagementClient: React.FC<UserManagementClientProps> = ({
  users,
  currentUserId,
}) => {
  const router = useRouter();
  const [status, setStatus] = useState<Status>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [newPermissions, setNewPermissions] = useState<EditorPermission[]>(
    DEFAULT_EDITOR_PERMISSIONS
  );
  const [isCreating, startCreating] = useTransition();
  const [pendingDelete, setPendingDelete] = useState<CmsUser | null>(null);
  const [isDeleting, startDeleting] = useTransition();

  const admins = users.filter((u) => u.role === ROLES.ADMIN);
  const editors = users.filter((u) => u.role === ROLES.EDITOR);
  const slotsLeft = MAX_EDITORS - editors.length;
  const isFull = slotsLeft <= 0;

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    startCreating(async () => {
      const res = await createEditorAccount({ name, email, permissions: newPermissions });
      if (res.success) {
        setStatus({ type: "success", text: `Editor account created for ${name.trim()}.` });
        setName("");
        setEmail("");
        setNewPermissions(DEFAULT_EDITOR_PERMISSIONS);
        router.refresh();
      } else {
        const fieldError = res.fieldErrors && Object.values(res.fieldErrors).flat()[0];
        setStatus({ type: "error", text: fieldError || res.error || "Could not create the account." });
      }
    });
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const editor = pendingDelete;
    startDeleting(async () => {
      const res = await deleteEditorAccount({ id: editor.id });
      setPendingDelete(null);
      if (res.success) {
        setStatus({ type: "success", text: `${editor.name}'s account was deleted.` });
        router.refresh();
      } else {
        setStatus({ type: "error", text: res.error || "Could not delete the account." });
      }
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-6">
        {status && (
          <Notification
            variant={status.type}
            message={status.text}
            onClose={() => setStatus(null)}
          />
        )}

        {/* Admin account */}
        <section aria-labelledby="admin-heading" className="space-y-3">
          <h3 id="admin-heading" className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
            Admin
          </h3>
          <ul className="space-y-3">
            {admins.map((admin) => (
              <li key={admin.id} className="rounded-lg border border-border bg-card p-4">
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-foreground">{admin.name}</h4>
                  <Badge variant="brand">{ROLE_LABELS[admin.role]}</Badge>
                  {admin.id === currentUserId && (
                    <span className="text-xs text-muted-foreground">(you)</span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">{admin.email}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  Has every permission, and is the only account that can approve and publish
                  articles or manage users.
                </p>
              </li>
            ))}
          </ul>
        </section>

        {/* Editor accounts */}
        <section aria-labelledby="editors-heading" className="space-y-3">
          <div className="flex items-baseline justify-between">
            <h3 id="editors-heading" className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
              Editors
            </h3>
            <span className="text-xs font-semibold text-muted-foreground" data-testid="editor-count">
              {editors.length} / {MAX_EDITORS} Editor accounts
            </span>
          </div>

          {editors.length === 0 ? (
            <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
              No Editor accounts yet. Create one with the form.
            </p>
          ) : (
            <ul className="space-y-3">
              {editors.map((editor) => (
                // key includes the saved values so the card resets after the server confirms a save
                <EditorCard
                  key={`${editor.id}:${editor.name}:${editor.email}:${editor.permissions.join(",")}`}
                  editor={editor}
                  onStatus={setStatus}
                  onDeleteRequest={setPendingDelete}
                />
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Create Editor */}
      <aside>
        <form
          onSubmit={handleCreate}
          className="rounded-lg border border-border bg-card p-4 space-y-4 lg:sticky lg:top-20"
          aria-labelledby="create-editor-heading"
        >
          <div>
            <h3 id="create-editor-heading" className="font-bold text-foreground">
              Create Editor account
            </h3>
            <p className="text-xs text-muted-foreground">
              {isFull
                ? `All ${MAX_EDITORS} Editor accounts are in use. Delete one to add another.`
                : `${slotsLeft} of ${MAX_EDITORS} Editor ${slotsLeft === 1 ? "slot" : "slots"} left.`}
            </p>
          </div>

          <fieldset className="space-y-4" disabled={isFull || isCreating}>
            <Input
              label="Full name"
              placeholder="e.g. Kasun Perera"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              label="Email"
              type="email"
              placeholder="name@sandeshaya.lk"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <PermissionCheckboxes
              idPrefix="new-editor"
              value={newPermissions}
              onToggle={(p) => setNewPermissions((prev) => togglePermission(prev, p))}
            />
          </fieldset>

          <Button type="submit" className="w-full" isLoading={isCreating} disabled={isFull}>
            Create Editor
          </Button>
        </form>
      </aside>

      <Dialog
        isOpen={pendingDelete !== null}
        onClose={() => !isDeleting && setPendingDelete(null)}
        title="Delete Editor account?"
        description={
          pendingDelete
            ? `${pendingDelete.name} (${pendingDelete.email}) will lose access to the CMS straight away. This can't be undone, but you can create the account again later.`
            : undefined
        }
      >
        <div className="flex justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            onClick={() => setPendingDelete(null)}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button type="button" variant="danger" onClick={confirmDelete} isLoading={isDeleting}>
            Delete account
          </Button>
        </div>
      </Dialog>
    </div>
  );
};
