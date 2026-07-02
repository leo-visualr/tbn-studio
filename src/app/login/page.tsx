import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/app/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

const demoRoles = [
  {
    label: "System admin",
    description: "TBN operator workspace",
    href: "/demo-login/system-admin",
  },
  {
    label: "Client admin",
    description: "Company settings and approvals",
    href: "/demo-login/client-admin",
  },
  {
    label: "Client user",
    description: "Project workspace access",
    href: "/demo-login/client-user",
  },
  {
    label: "Guest",
    description: "Read-only project review",
    href: "/demo-login/guest",
  },
];

export const metadata: Metadata = {
  title: "Sign in",
};

export default function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Editorial panel */}
      <div className="hidden flex-col justify-between border-r bg-muted/40 p-12 lg:flex">
        <Link href="/" className="flex items-center gap-2">
          <LogoMark size={32} className="rounded-md" />
          <span className="font-serif text-[20px] font-medium tracking-tight">
            TBN Studio
          </span>
        </Link>
        <div className="measure">
          <div className="eyebrow mb-4">TBN Studio</div>
          <h1 className="title-serif text-[34px] leading-[1.15]">
            One workspace for the entire strategic discovery phase.
          </h1>
          <p className="mt-5 leading-relaxed text-muted-foreground">
            Context sheets, roadmap, surveys, sitemap, prototypes and contracts —
            guided end to end, AI-assisted and always human-in-the-loop.
          </p>
        </div>
        <p className="text-[12px] text-muted-foreground">
          Hosted in Australia · Invite-only · © TBN 2026
        </p>
      </div>

      {/* Sign in */}
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-[360px] animate-fade-up">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <LogoMark size={32} className="rounded-md" />
            <span className="font-serif text-[20px] font-medium tracking-tight">
              TBN Studio
            </span>
          </div>
          <div className="eyebrow mb-2">Welcome back</div>
          <h2 className="title-serif mb-1 text-[24px]">Sign in to your workspace</h2>
          <p className="mb-7 text-[13.5px] text-muted-foreground">
            Access is invite-only. There is no public sign-up.
          </p>

          <Button variant="outline" className="h-10 w-full" nativeButton={false} render={<Link href="/" />}>
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
              <path fill="#4285F4" d="M22.5 12.2c0-.7-.1-1.4-.2-2H12v3.8h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2-1.9 3.3-4.7 3.3-7.8Z" />
              <path fill="#34A853" d="M12 23c3 0 5.4-1 7.2-2.7l-3.5-2.7c-1 .7-2.2 1-3.7 1-2.8 0-5.2-1.9-6.1-4.5H2.3v2.8A11 11 0 0 0 12 23Z" />
              <path fill="#FBBC05" d="M5.9 14.1a6.6 6.6 0 0 1 0-4.2V7.1H2.3a11 11 0 0 0 0 9.8l3.6-2.8Z" />
              <path fill="#EA4335" d="M12 5.4c1.6 0 3 .5 4.1 1.6l3.1-3.1A11 11 0 0 0 2.3 7.1l3.6 2.8C6.8 7.3 9.2 5.4 12 5.4Z" />
            </svg>
            Continue with Google
          </Button>

          <div className="my-5 flex items-center gap-3 text-[12px] text-muted-foreground">
            <Separator className="flex-1" />
            or
            <Separator className="flex-1" />
          </div>

          <form className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Work email</Label>
              <Input id="email" type="email" defaultValue="tom@tbn.com.au" />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="#" className="text-[12px] text-muted-foreground hover:text-foreground">
                  Forgot?
                </Link>
              </div>
              <Input id="password" type="password" defaultValue="password" />
            </div>
            <Button className="h-10 w-full" nativeButton={false} render={<Link href="/" />}>
              Sign in
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3 text-[12px] text-muted-foreground">
            <Separator className="flex-1" />
            demo access
            <Separator className="flex-1" />
          </div>

          <div className="grid gap-2">
            {demoRoles.map((role) => (
              <Button
                key={role.label}
                variant="outline"
                className="h-auto w-full justify-between px-3 py-2 text-left"
                nativeButton={false}
                render={<Link href={role.href} />}
              >
                <span>
                  <span className="block text-[13px] font-medium">{role.label}</span>
                  <span className="block text-[11.5px] font-normal text-muted-foreground">
                    {role.description}
                  </span>
                </span>
                <span className="text-[11px] font-normal text-muted-foreground">
                  Enter
                </span>
              </Button>
            ))}
          </div>

          <p className="mt-6 text-center text-[12.5px] text-muted-foreground">
            Need access? Ask a TBN admin to send you an invite.
          </p>
        </div>
      </div>
    </div>
  );
}
