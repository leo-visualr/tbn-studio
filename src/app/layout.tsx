import type { Metadata } from "next";
import { DM_Sans, Geist_Mono, Inter, Newsreader, Outfit } from "next/font/google";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/app/theme-provider";
import { DemoSessionProvider } from "@/lib/demo-session-client";
import { getDemoSession } from "@/lib/demo-session-server";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const newsreader = Newsreader({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

// Reads the demo-session cookie before first paint and marks <html> with the
// guest state, so edit-only controls can be hidden via CSS immediately —
// eliminating the flash of edit UI before React hydrates the live session.
const sessionScript = `
(() => {
  try {
    var match = document.cookie.split("; ").find(function (entry) {
      return entry.indexOf("tbn-demo-session=") === 0;
    });
    var role = match ? decodeURIComponent(match.split("=").slice(1).join("=")) : "";
    var params = new URLSearchParams(window.location.search);
    if (params.get("demo")) role = params.get("demo");
    document.documentElement.dataset.demoRole = role || "system-admin";
  } catch (_) {}
})();
`;

// The studio theme is locked to "legora" for this project. Only the
// light/dark mode follows user/system preference; the palette and fonts are
// fixed so the project can never accidentally switch to another theme.
const themeScript = `
(() => {
  try {
    const saved = localStorage.getItem("tbn-theme") || localStorage.getItem("theme") || "system";
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const useDark = saved === "dark" || (saved === "system" && prefersDark);
    document.documentElement.dataset.theme = useDark ? "dark" : "light";
    document.documentElement.dataset.studioTheme = "legora";
    document.documentElement.classList.toggle("dark", useDark);
    document.body?.classList.toggle("dark", useDark);
    document.documentElement.style.colorScheme = useDark ? "dark" : "light";
    if (document.body) document.body.style.colorScheme = useDark ? "dark" : "light";
  } catch (_) {}
})();
`;

export const metadata: Metadata = {
  title: {
    template: "%s - TBN Studio",
    default: "TBN Studio",
  },
  description:
    "Project View V2 workspace for foundation, data, and surface blueprint planning.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getDemoSession();

  return (
    <html
      lang="en"
      data-demo-role={session.role}
      className={`${inter.variable} ${newsreader.variable} ${geistMono.variable} ${outfit.variable} ${dmSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script
          id="tbn-session-init"
          dangerouslySetInnerHTML={{ __html: sessionScript }}
        />
        <script
          id="tbn-theme-init"
          dangerouslySetInnerHTML={{ __html: themeScript }}
        />
      </head>
      <body className="min-h-full bg-background text-foreground" suppressHydrationWarning>
        <ThemeProvider>
          <DemoSessionProvider initialSession={session}>
            <TooltipProvider>{children}</TooltipProvider>
          </DemoSessionProvider>
          <Toaster position="bottom-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}
