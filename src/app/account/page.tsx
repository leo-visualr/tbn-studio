import type { Metadata } from "next";
import Link from "next/link";

import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getAvatarSrc } from "@/lib/avatars";
import { Badge } from "@/components/ui/badge";
import { ThemeSelector } from "@/components/app/theme-selector";
import { CURRENT_USER, MEMBERSHIPS, getOrganization, getOrganizationSeatUsage } from "@/lib/data";

export const metadata: Metadata = {
  title: "My Account",
};

export default function AccountPage() {
  return (
    <AppShell context="app" crumbs={[{ label: "My Account" }]}>
      <div className="mx-auto max-w-[720px]">
        <PageHeader eyebrow="Settings" title="My Account" />

        {/* Profile */}
        <Card className="mb-4 gap-4 p-5">
          <h2 className="font-serif text-[18px]">Profile</h2>
          <div className="flex items-center gap-4">
            <Avatar size="lg">
              <AvatarImage src={getAvatarSrc(CURRENT_USER.name)} alt={CURRENT_USER.name} />
              <AvatarFallback className="bg-primary font-serif text-[18px] text-primary-foreground">
                {CURRENT_USER.initials}
              </AvatarFallback>
            </Avatar>
            <Button variant="outline" size="sm">
              Change photo
            </Button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full name</Label>
              <Input id="name" defaultValue={CURRENT_USER.name} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="role">Role</Label>
              <Input id="role" defaultValue={CURRENT_USER.role} disabled />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" defaultValue={CURRENT_USER.email} />
            </div>
          </div>
          <div className="flex justify-end">
            <Button>Save changes</Button>
          </div>
        </Card>

        {/* Workspace access */}
        <Card className="mb-4 gap-4 p-5">
          <div>
            <h2 className="font-serif text-[18px]">Workspace access</h2>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              Multi-tenant access is granted through company memberships and billable seats.
            </p>
          </div>
          <div className="space-y-3">
            {MEMBERSHIPS.filter((membership) => membership.email === CURRENT_USER.email).map(
              (membership) => {
                const organization = getOrganization(membership.organizationId);
                const usage = getOrganizationSeatUsage(organization.id);
                return (
                  <div key={membership.id} className="rounded-lg border p-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="font-medium">{organization.name}</div>
                        <div className="mt-0.5 text-[12px] text-muted-foreground">
                          {organization.primaryDomain}
                        </div>
                      </div>
                      <Badge variant={organization.kind === "operator" ? "default" : "secondary"}>
                        {membership.role}
                      </Badge>
                    </div>
                    <div className="mt-3 grid gap-2 text-[12px] text-muted-foreground sm:grid-cols-3">
                      <span>Plan {organization.plan}</span>
                      <span>
                        Seats {usage.activeSeats + usage.invitedSeats}/{usage.seatLimit}
                      </span>
                      <span>Status {organization.billingStatus}</span>
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </Card>

        {/* Password */}
        <Card className="mb-4 gap-4 p-5">
          <h2 className="font-serif text-[18px]">Password</h2>
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="current">Current password</Label>
              <Input id="current" type="password" defaultValue="password" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="new">New password</Label>
                <Input id="new" type="password" placeholder="••••••••" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="confirm">Confirm new password</Label>
                <Input id="confirm" type="password" placeholder="••••••••" />
              </div>
            </div>
          </div>
          <div className="flex justify-end">
            <Button>Update password</Button>
          </div>
        </Card>

        {/* Appearance */}
        <Card className="mb-4 gap-4 p-5">
          <div>
            <h2 className="font-serif text-[18px]">Appearance</h2>
            <p className="mt-1 text-[12.5px] text-muted-foreground">
              Choose how TBN Studio should render on this device.
            </p>
          </div>
          <ThemeSelector />
        </Card>

        {/* Session */}
        <Card className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-[18px]">Session</h2>
              <p className="mt-1 text-[12.5px] text-muted-foreground">
                Signed in on this device · Sydney, AU
              </p>
            </div>
            <Button variant="outline" nativeButton={false} render={<Link href="/login" />}>
              Log out
            </Button>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
