"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { KeyRound, Plus, Trash2, UserPlus } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getAvatarSrc } from "@/lib/avatars";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  CLIENT_MEMBERSHIP_ROLES,
  type Membership,
  type MembershipRole,
  type Project,
} from "@/lib/data";

function initialsFor(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

type Draft = {
  id: string;
  name: string;
  email: string;
  role: MembershipRole;
  status: Membership["status"];
  /** undefined = access to all projects. */
  projectAccess: string[] | undefined;
};

function toDraft(member: Membership): Draft {
  return {
    id: member.id,
    name: member.name,
    email: member.email,
    role: member.role,
    status: member.status,
    projectAccess: member.projectAccess,
  };
}

export function CustomerUsersManager({
  organizationId,
  initialUsers,
  projects,
}: {
  organizationId: string;
  initialUsers: Membership[];
  projects: Project[];
}) {
  const [users, setUsers] = useState<Membership[]>(initialUsers);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isNew = editingId === "new";

  const editingUser = useMemo(
    () => users.find((u) => u.id === editingId) ?? null,
    [users, editingId]
  );

  function openEdit(member: Membership) {
    setDraft(toDraft(member));
    setEditingId(member.id);
  }

  function openNew() {
    setDraft({
      id: "new",
      name: "",
      email: "",
      role: "Client Member",
      status: "Invited",
      projectAccess: undefined,
    });
    setEditingId("new");
  }

  function closeDrawer() {
    setEditingId(null);
    setDraft(null);
  }

  function patchDraft(patch: Partial<Draft>) {
    setDraft((prev) => (prev ? { ...prev, ...patch } : prev));
  }

  const allProjectsSelected = draft?.projectAccess === undefined;

  function toggleAllProjects(all: boolean) {
    if (all) {
      patchDraft({ projectAccess: undefined });
    } else {
      // Switch to restricted mode, starting from the current effective set.
      patchDraft({ projectAccess: projects.map((p) => p.id) });
    }
  }

  function toggleProject(projectId: string) {
    if (!draft) return;
    const current = draft.projectAccess ?? projects.map((p) => p.id);
    const next = current.includes(projectId)
      ? current.filter((id) => id !== projectId)
      : [...current, projectId];
    patchDraft({ projectAccess: next });
  }

  function projectChecked(projectId: string) {
    if (!draft) return false;
    if (draft.projectAccess === undefined) return true;
    return draft.projectAccess.includes(projectId);
  }

  function handleSave() {
    if (!draft) return;
    if (!draft.name.trim() || !draft.email.trim()) {
      toast.error("Name and email are required");
      return;
    }

    // Normalise: an empty restricted list means no project access; a full list
    // collapses back to "all".
    let projectAccess = draft.projectAccess;
    if (projectAccess && projectAccess.length === projects.length) {
      projectAccess = undefined;
    }

    if (isNew) {
      const member: Membership = {
        id: `mem-${organizationId}-${Date.now()}`,
        organizationId,
        name: draft.name.trim(),
        initials: initialsFor(draft.name),
        email: draft.email.trim(),
        role: draft.role,
        status: "Invited",
        seat: "billable",
        projectAccess,
      };
      setUsers((prev) => [...prev, member]);
      toast.success(`Invite sent to ${member.email}`);
    } else {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === draft.id
            ? {
                ...u,
                name: draft.name.trim(),
                initials: initialsFor(draft.name),
                email: draft.email.trim(),
                role: draft.role,
                projectAccess,
              }
            : u
        )
      );
      toast.success("User updated");
    }
    closeDrawer();
  }

  function handleResetPassword() {
    if (!editingUser) return;
    toast.success(`Password reset email sent to ${editingUser.email}`);
  }

  function handleDelete() {
    if (!editingUser) return;
    setUsers((prev) => prev.filter((u) => u.id !== editingUser.id));
    toast.success(`${editingUser.name} removed`);
    setConfirmDelete(false);
    closeDrawer();
  }

  function accessLabel(member: Membership) {
    if (!member.projectAccess) return "All projects";
    if (member.projectAccess.length === 0) return "No projects";
    return `${member.projectAccess.length} of ${projects.length} projects`;
  }

  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <div className="eyebrow">Users · {users.length}</div>
        <Button size="sm" onClick={openNew}>
          <UserPlus />
          Add user
        </Button>
      </div>

      <Card className="gap-0 py-0">
        {users.length === 0 ? (
          <div className="p-6 text-center text-[13px] text-muted-foreground">
            No users yet. Add the first one to get started.
          </div>
        ) : (
          users.map((member) => (
            <button
              key={member.id}
              type="button"
              onClick={() => openEdit(member)}
              className="flex w-full items-center gap-3 border-b p-4 text-left transition-colors last:border-b-0 hover:bg-muted/40"
            >
              <Avatar size="sm">
                <AvatarImage src={getAvatarSrc(member.name)} alt={member.name} />
                <AvatarFallback className="text-[10px]">
                  {member.initials}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="truncate text-[13.5px] font-medium">
                    {member.name}
                  </span>
                  {member.status === "Invited" ? (
                    <Badge variant="secondary">Invited</Badge>
                  ) : null}
                </div>
                <div className="truncate text-[11.5px] text-muted-foreground">
                  {member.email}
                </div>
              </div>
              <div className="hidden text-right sm:block">
                <div className="text-[12px]">{member.role}</div>
                <div className="text-[11px] text-muted-foreground">
                  {accessLabel(member)}
                </div>
              </div>
            </button>
          ))
        )}
      </Card>

      <Sheet
        open={editingId !== null}
        onOpenChange={(open) => {
          if (!open) closeDrawer();
        }}
      >
        <SheetContent className="w-full overflow-y-auto sm:max-w-md">
          {draft ? (
            <>
              <SheetHeader>
                <SheetTitle>{isNew ? "Add user" : "Edit user"}</SheetTitle>
                <SheetDescription>
                  {isNew
                    ? "Invite a new user to this customer workspace."
                    : "Manage this user's role, project access and account."}
                </SheetDescription>
              </SheetHeader>

              <div className="flex flex-1 flex-col gap-5 px-4">
                {!isNew ? (
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={getAvatarSrc(draft.name)} alt={draft.name} />
                      <AvatarFallback>{initialsFor(draft.name)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="truncate text-[14px] font-medium">
                        {draft.name}
                      </div>
                      <div className="truncate text-[12px] text-muted-foreground">
                        {draft.status}
                      </div>
                    </div>
                  </div>
                ) : null}

                <div className="space-y-1.5">
                  <Label htmlFor="user-name">Full name</Label>
                  <Input
                    id="user-name"
                    value={draft.name}
                    placeholder="Jane Doe"
                    onChange={(e) => patchDraft({ name: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="user-email">Email</Label>
                  <Input
                    id="user-email"
                    type="email"
                    value={draft.email}
                    placeholder="jane@company.com"
                    onChange={(e) => patchDraft({ email: e.target.value })}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label>Role</Label>
                  <Select
                    value={draft.role}
                    onValueChange={(value) =>
                      patchDraft({ role: (value as MembershipRole) ?? draft.role })
                    }
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CLIENT_MEMBERSHIP_ROLES.map((role) => (
                        <SelectItem key={role} value={role}>
                          {role}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Project access */}
                <div className="space-y-2">
                  <Label>Project access</Label>
                  <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border p-2.5 text-[13px]">
                    <input
                      type="checkbox"
                      className="size-4 accent-primary"
                      checked={allProjectsSelected}
                      onChange={(e) => toggleAllProjects(e.target.checked)}
                    />
                    <span>
                      <span className="block font-medium">All projects</span>
                      <span className="block text-[11.5px] text-muted-foreground">
                        User can see every project in this workspace.
                      </span>
                    </span>
                  </label>

                  {!allProjectsSelected ? (
                    <div className="space-y-1 rounded-lg border p-2">
                      {projects.length === 0 ? (
                        <div className="px-1 py-2 text-[12px] text-muted-foreground">
                          This customer has no projects yet.
                        </div>
                      ) : (
                        projects.map((project) => (
                          <label
                            key={project.id}
                            className="flex cursor-pointer items-center gap-2.5 rounded-md px-1.5 py-1.5 text-[13px] hover:bg-muted/50"
                          >
                            <input
                              type="checkbox"
                              className="size-4 accent-primary"
                              checked={projectChecked(project.id)}
                              onChange={() => toggleProject(project.id)}
                            />
                            <span className="min-w-0 flex-1 truncate">
                              {project.name}
                            </span>
                          </label>
                        ))
                      )}
                    </div>
                  ) : null}
                </div>

                {/* Account actions (existing users only) */}
                {!isNew ? (
                  <div className="space-y-2 rounded-lg border border-dashed p-3">
                    <div className="text-[12px] font-medium text-muted-foreground">
                      Account
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleResetPassword}
                      >
                        <KeyRound />
                        Reset password
                      </Button>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => setConfirmDelete(true)}
                      >
                        <Trash2 />
                        Delete account
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>

              <SheetFooter className="flex-row justify-end gap-2">
                <Button variant="outline" onClick={closeDrawer}>
                  Cancel
                </Button>
                <Button onClick={handleSave}>
                  {isNew ? (
                    <>
                      <Plus />
                      Add user
                    </>
                  ) : (
                    "Save changes"
                  )}
                </Button>
              </SheetFooter>
            </>
          ) : null}
        </SheetContent>
      </Sheet>

      <Dialog
        open={confirmDelete}
        onOpenChange={(open) => setConfirmDelete(open)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this user?</DialogTitle>
            <DialogDescription>
              {editingUser
                ? `${editingUser.name} will lose access immediately. This cannot be undone.`
                : "This cannot be undone."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 />
              Delete account
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
