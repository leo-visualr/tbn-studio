import type { Metadata } from "next";

import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { FeatureToggles } from "@/components/app/feature-toggles";
import { LlmProviders } from "@/components/app/llm-providers";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getAvatarSrc } from "@/lib/avatars";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { MEMBERSHIPS, getOrganization } from "@/lib/data";

function roleVariant(role: string) {
  return role.startsWith("TBN Admin") ? "default" : "outline";
}

export const metadata: Metadata = {
  title: "Admin",
};

export default function AdminPage() {
  const systemAdminMemberships = MEMBERSHIPS.filter(
    (membership) => getOrganization(membership.organizationId).kind === "operator"
  );

  return (
    <AppShell context="app" crumbs={[{ label: "Admin" }]}>
      <PageHeader
        eyebrow="TBN internal"
        title="Admin"
        description="Companies, seats, subdomains, billing and per-tenant workspace control."
      />

      <Tabs defaultValue="users" className="gap-6">
        <TabsList variant="line" className="w-full justify-start border-b">
          <TabsTrigger value="users" className="flex-none">
            Seats &amp; Users
          </TabsTrigger>
          <TabsTrigger value="flags" className="flex-none">
            Feature Toggles
          </TabsTrigger>
          <TabsTrigger value="llms" className="flex-none">
            AI Models
          </TabsTrigger>
        </TabsList>

        {/* Users */}
        <TabsContent value="users">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="eyebrow">System admins · {systemAdminMemberships.length}</h2>
            <Button size="sm">Invite admin</Button>
          </div>
          <p className="mb-3 text-[12.5px] text-muted-foreground">
            TBN internal team members. Customer users are managed under each company in the Customers area.
          </p>
          <Card className="py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4 text-[12px] text-muted-foreground">Name</TableHead>
                  <TableHead className="text-[12px] text-muted-foreground">Role</TableHead>
                  <TableHead className="text-[12px] text-muted-foreground">Seat</TableHead>
                  <TableHead className="pr-4 text-[12px] text-muted-foreground">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {systemAdminMemberships.map((membership) => (
                  <TableRow key={membership.id}>
                    <TableCell className="py-3 pl-4">
                      <div className="flex items-center gap-2.5">
                        <Avatar size="sm">
                          <AvatarImage src={getAvatarSrc(membership.name)} alt={membership.name} />
                          <AvatarFallback className="text-[10px]">{membership.initials}</AvatarFallback>
                        </Avatar>
                        <span>
                          <span className="block">{membership.name}</span>
                          <span className="block text-[11px] text-muted-foreground">
                            {membership.email}
                          </span>
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={roleVariant(membership.role)}>{membership.role}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{membership.seat}</TableCell>
                    <TableCell
                      className={`pr-4 ${membership.status === "Invited" ? "text-amber-700" : "text-muted-foreground"}`}
                    >
                      {membership.status}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {/* Feature toggles */}
        <TabsContent value="flags">
          <FeatureToggles />
        </TabsContent>

        {/* Available AI models */}
        <TabsContent value="llms">
          <LlmProviders />
        </TabsContent>
      </Tabs>
    </AppShell>
  );
}
