"use client";

import { useState, type ReactElement } from "react";
import { toast } from "sonner";
import { Check, Copy, Globe, Link2, Lock, Plus, Share2, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { getAvatarSrc } from "@/lib/avatars";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type Visibility = "anyone" | "invited";

type Teammate = {
  id: string;
  name: string;
  email: string;
  initials: string;
};

const SUGGESTED_TEAMMATES: Teammate[] = [
  { id: "u1", name: "Vanessa Park", email: "vanessa.park@tbnstudio.com", initials: "VP" },
  { id: "u2", name: "Marcus Reyes", email: "marcus.reyes@tbnstudio.com", initials: "MX" },
  { id: "u3", name: "Tom Sawyer", email: "tom.sawyer@tbnstudio.com", initials: "TS" },
  { id: "u4", name: "Dana Keller", email: "dana.keller@northwind.com.au", initials: "DK" },
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ShareDialog({
  url,
  trigger,
}: {
  url?: string;
  trigger?: ReactElement;
}) {
  const [visibility, setVisibility] = useState<Visibility>("invited");
  const [emailDraft, setEmailDraft] = useState("");
  const [invitedEmails, setInvitedEmails] = useState<string[]>([]);
  const [taggedIds, setTaggedIds] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const shareUrl =
    url ??
    (typeof window !== "undefined" ? window.location.href : "https://tbn.studio/share");

  const addEmail = () => {
    const value = emailDraft.trim().toLowerCase();
    if (!value) return;
    if (!EMAIL_RE.test(value)) {
      toast.error("Enter a valid email address.");
      return;
    }
    if (invitedEmails.includes(value)) {
      toast.info("That person is already invited.");
      setEmailDraft("");
      return;
    }
    setInvitedEmails((prev) => [...prev, value]);
    setEmailDraft("");
  };

  const removeEmail = (email: string) =>
    setInvitedEmails((prev) => prev.filter((e) => e !== email));

  const toggleTag = (id: string) =>
    setTaggedIds((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );

  const copyUrl = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareUrl);
      }
      setCopied(true);
      toast.success("Public link copied to clipboard.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy the link.");
    }
  };

  const recipientCount = invitedEmails.length + taggedIds.length;

  const share = () => {
    if (visibility === "invited" && recipientCount === 0) {
      toast.info("Add at least one person, or switch to “Anyone with the link”.");
      return;
    }
    toast.success(
      visibility === "anyone"
        ? "Sharing enabled — anyone with the link can now view."
        : `Invitations sent to ${recipientCount} ${recipientCount === 1 ? "person" : "people"}.`
    );
  };

  return (
    <Dialog>
      <DialogTrigger
        render={
          trigger ?? (
            <Button variant="outline">
              <Share2 />
              Share
            </Button>
          )
        }
      />
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share this workspace</DialogTitle>
          <DialogDescription>
            Invite people by email, tag teammates, or copy a public link to share.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Invite by email */}
          <div className="space-y-1.5">
            <Label htmlFor="share-email">Invite by email</Label>
            <div className="flex gap-2">
              <Input
                id="share-email"
                type="email"
                placeholder="name@company.com"
                value={emailDraft}
                onChange={(e) => setEmailDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addEmail();
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={addEmail}
                aria-label="Add email"
              >
                <Plus />
              </Button>
            </div>
            {invitedEmails.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {invitedEmails.map((email) => (
                  <Badge key={email} variant="secondary" className="gap-1 pr-1">
                    {email}
                    <button
                      type="button"
                      onClick={() => removeEmail(email)}
                      aria-label={`Remove ${email}`}
                      className="rounded-full p-0.5 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
                    >
                      <X className="size-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            ) : null}
          </div>

          {/* Tag teammates */}
          <div className="space-y-1.5">
            <Label>Tag teammates</Label>
            <ul className="space-y-1">
              {SUGGESTED_TEAMMATES.map((mate) => {
                const tagged = taggedIds.includes(mate.id);
                return (
                  <li key={mate.id}>
                    <button
                      type="button"
                      onClick={() => toggleTag(mate.id)}
                      aria-pressed={tagged}
                      className={cn(
                        "flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-1.5 text-left transition-colors",
                        tagged
                          ? "border-foreground/30 bg-muted/60"
                          : "border-transparent hover:bg-muted/40"
                      )}
                    >
                      <Avatar className="size-7 shrink-0">
                        <AvatarImage src={getAvatarSrc(mate.name)} alt={mate.name} />
                        <AvatarFallback className="text-[11px] font-medium text-foreground">
                          {mate.initials}
                        </AvatarFallback>
                      </Avatar>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium">
                          {mate.name}
                        </span>
                        <span className="block truncate text-[11.5px] text-muted-foreground">
                          {mate.email}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                          tagged
                            ? "border-foreground bg-foreground text-background"
                            : "border-border text-transparent"
                        )}
                      >
                        <Check className="size-3" />
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Visibility */}
          <div className="space-y-1.5">
            <Label htmlFor="share-visibility">Visibility</Label>
            <Select
              value={visibility}
              onValueChange={(value) => setVisibility(value as Visibility)}
            >
              <SelectTrigger id="share-visibility" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="anyone">
                  <Globe className="size-4 text-muted-foreground" />
                  Anyone with the link
                </SelectItem>
                <SelectItem value="invited">
                  <Lock className="size-4 text-muted-foreground" />
                  Invited people only
                </SelectItem>
              </SelectContent>
            </Select>
            <p className="text-[11.5px] text-muted-foreground">
              {visibility === "anyone"
                ? "Anyone with the link can open this workspace without an invite."
                : "Only people you invite or tag can open this workspace."}
            </p>
          </div>

          {/* Public URL */}
          <div className="space-y-1.5">
            <Label htmlFor="share-url">Public link</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Link2 className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="share-url"
                  readOnly
                  value={shareUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  className="pl-8"
                />
              </div>
              <Button type="button" variant="outline" onClick={copyUrl}>
                {copied ? <Check /> : <Copy />}
                {copied ? "Copied" : "Copy"}
              </Button>
            </div>
          </div>
        </div>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
          <DialogClose render={<Button onClick={share} />}>
            {visibility === "anyone" ? "Enable sharing" : "Send invites"}
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
