"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Search } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getAvatarSrc } from "@/lib/avatars";
import { Badge } from "@/components/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { getAppSpecimen } from "@/components/app/component-inventory-specimens";
import { LogoMark } from "@/components/app/logo";
import { PageHeader } from "@/components/app/page-header";
import { StatusDot, statusLabel } from "@/components/app/status-dot";
import { cn } from "@/lib/utils";
import {
  LEVEL_LABELS,
  LEVEL_ORDER,
  LEVEL_SUMMARIES,
  type ComponentLevel,
  type InventoryEntry,
} from "@/lib/component-inventory";
import type { ComponentUsage, PageEntry } from "@/lib/component-usage";

type Selection =
  | { kind: "component"; id: string }
  | { kind: "page"; route: string };

// ── Live specimens for a handful of atoms ────────────────────────────────────

function SpecimenRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground/70">
        {label}
      </span>
      <div className="flex flex-wrap items-center gap-2">{children}</div>
    </div>
  );
}

function LiveSpecimen({ entry }: { entry: InventoryEntry }) {
  switch (entry.id) {
    case "button":
      return (
        <div className="flex flex-col gap-4">
          <SpecimenRow label="Variants">
            {(entry.variants ?? []).map((variant) => (
              <Button
                key={variant}
                variant={variant as never}
                size="sm"
                type="button"
              >
                {variant}
              </Button>
            ))}
          </SpecimenRow>
          <SpecimenRow label="Sizes">
            <Button size="xs" type="button" variant="outline">xs</Button>
            <Button size="sm" type="button" variant="outline">sm</Button>
            <Button size="default" type="button" variant="outline">default</Button>
            <Button size="lg" type="button" variant="outline">lg</Button>
          </SpecimenRow>
        </div>
      );
    case "badge":
      return (
        <SpecimenRow label="Variants">
          {(entry.variants ?? []).map((variant) => (
            <Badge key={variant} variant={variant as never}>
              {variant}
            </Badge>
          ))}
        </SpecimenRow>
      );
    case "input":
      return (
        <SpecimenRow label="Specimen">
          <Input placeholder="Northwind Traders" className="max-w-60" />
        </SpecimenRow>
      );
    case "switch":
      return (
        <SpecimenRow label="Specimen">
          <Switch defaultChecked />
          <Switch />
        </SpecimenRow>
      );
    case "avatar":
      return (
        <SpecimenRow label="Specimen">
          <Avatar size="sm">
            <AvatarImage src={getAvatarSrc("Tom Sawyer")} alt="Tom Sawyer" />
            <AvatarFallback className="text-[10px] font-medium">TS</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback className="text-[11px] font-medium">NT</AvatarFallback>
          </Avatar>
        </SpecimenRow>
      );
    case "progress":
      return (
        <SpecimenRow label="Specimen">
          <Progress value={62} className="w-56" />
        </SpecimenRow>
      );
    case "skeleton":
      return (
        <SpecimenRow label="Specimen">
          <div className="flex w-56 flex-col gap-2">
            <Skeleton className="h-3 w-2/3" />
            <Skeleton className="h-3 w-full" />
          </div>
        </SpecimenRow>
      );
    case "separator":
      return (
        <SpecimenRow label="Specimen">
          <div className="w-56">
            <Separator />
          </div>
        </SpecimenRow>
      );
    case "status-dot":
      return (
        <SpecimenRow label="Variants">
          {(["done", "active", "locked"] as const).map((status) => (
            <span
              key={status}
              className="flex items-center gap-1.5 text-[12px] text-muted-foreground"
            >
              <StatusDot status={status} />
              {statusLabel(status)}
            </span>
          ))}
        </SpecimenRow>
      );
    case "textarea":
      return (
        <SpecimenRow label="Specimen">
          <Textarea
            placeholder="One quiet sentence about the project."
            className="max-w-80"
            rows={3}
          />
        </SpecimenRow>
      );
    case "label":
      return (
        <SpecimenRow label="Specimen">
          <div className="flex w-60 flex-col gap-1.5">
            <Label htmlFor="specimen-label-input">Organisation</Label>
            <Input id="specimen-label-input" placeholder="Northwind Traders" />
          </div>
        </SpecimenRow>
      );
    case "card":
      return (
        <SpecimenRow label="Specimen">
          <Card className="w-64 gap-2 p-4">
            <div className="eyebrow">Section</div>
            <p className="text-[13px] leading-relaxed text-muted-foreground">
              Hairline ring, rounded-xl corners, quiet type.
            </p>
          </Card>
        </SpecimenRow>
      );
    case "tooltip":
      return (
        <SpecimenRow label="Specimen — hover">
          <Tooltip>
            <TooltipTrigger
              render={<Button variant="outline" type="button" />}
            >
              Hover me
            </TooltipTrigger>
            <TooltipContent side="top">Quiet contextual hint</TooltipContent>
          </Tooltip>
        </SpecimenRow>
      );
    case "select":
      return (
        <SpecimenRow label="Specimen">
          <Select defaultValue="inter">
            <SelectTrigger size="sm" className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="start">
              <SelectItem value="inter">Inter</SelectItem>
              <SelectItem value="newsreader">Newsreader</SelectItem>
            </SelectContent>
          </Select>
        </SpecimenRow>
      );
    case "tabs":
      return (
        <SpecimenRow label="Specimen">
          <Tabs defaultValue="one" className="w-72">
            <TabsList>
              <TabsTrigger value="one">Overview</TabsTrigger>
              <TabsTrigger value="two">Activity</TabsTrigger>
            </TabsList>
            <TabsContent value="one" className="text-[12.5px] text-muted-foreground">
              Sectioned content, no page reload.
            </TabsContent>
            <TabsContent value="two" className="text-[12.5px] text-muted-foreground">
              Second panel.
            </TabsContent>
          </Tabs>
        </SpecimenRow>
      );
    case "breadcrumb":
      return (
        <SpecimenRow label="Specimen">
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem>
                <BreadcrumbLink href="#">Meridian Kitchenware</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>Foundation</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
        </SpecimenRow>
      );
    case "table":
      return (
        <SpecimenRow label="Specimen">
          <Table className="max-w-96">
            <TableHeader>
              <TableRow>
                <TableHead>Project</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell>Meridian Kitchenware</TableCell>
                <TableCell>In progress</TableCell>
              </TableRow>
              <TableRow>
                <TableCell>Northwind Traders</TableCell>
                <TableCell>Done</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </SpecimenRow>
      );
    case "dropdown-menu":
      return (
        <SpecimenRow label="Specimen — click">
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="outline" type="button" />}>
              Open menu
              <ChevronDown />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuItem>Rename</DropdownMenuItem>
              <DropdownMenuItem>Duplicate</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SpecimenRow>
      );
    case "dialog":
      return (
        <SpecimenRow label="Specimen — click">
          <Dialog>
            <DialogTrigger render={<Button variant="outline" type="button" />}>
              Open dialog
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Specimen dialog</DialogTitle>
                <DialogDescription>
                  Modal surface with header and dismiss affordances.
                </DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>
        </SpecimenRow>
      );
    case "sheet":
      return (
        <SpecimenRow label="Specimen — click">
          <Sheet>
            <SheetTrigger render={<Button variant="outline" type="button" />}>
              Open sheet
            </SheetTrigger>
            <SheetContent side="right">
              <SheetHeader>
                <SheetTitle>Specimen sheet</SheetTitle>
                <SheetDescription>
                  Edge-anchored panel, also used for the mobile sidebar.
                </SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>
        </SpecimenRow>
      );
    case "popover":
      return (
        <SpecimenRow label="Specimen — click">
          <Popover>
            <PopoverTrigger render={<Button variant="outline" type="button" />}>
              Open popover
            </PopoverTrigger>
            <PopoverContent className="w-56 text-[12.5px] text-muted-foreground">
              Anchored, non-modal floating panel.
            </PopoverContent>
          </Popover>
        </SpecimenRow>
      );
    case "scroll-area":
      return (
        <SpecimenRow label="Specimen — scroll">
          <ScrollArea className="h-24 w-56 rounded-lg border p-2">
            <div className="flex flex-col gap-1 text-[12px] text-muted-foreground">
              {Array.from({ length: 12 }).map((_, i) => (
                <span key={i}>Evidence item {i + 1}</span>
              ))}
            </div>
          </ScrollArea>
        </SpecimenRow>
      );
    case "sonner":
      return (
        <SpecimenRow label="Specimen — click">
          <Button
            variant="outline"
            type="button"
            onClick={() => toast("Context sheet saved.")}
          >
            Fire toast
          </Button>
        </SpecimenRow>
      );
    case "page-header":
      return (
        <SpecimenRow label="Specimen">
          <div className="w-full">
            <PageHeader
              eyebrow="Step label"
              title="Section title"
              description="One quiet sentence describing the section."
              className="mb-0"
            />
          </div>
        </SpecimenRow>
      );
    case "logo":
      return (
        <SpecimenRow label="Specimen">
          <LogoMark size={28} className="rounded-md" />
          <LogoMark size={40} className="rounded-lg" />
        </SpecimenRow>
      );
    default:
      return null;
  }
}

// Scaled-down live render of a real route, so composed components can be seen
// in their actual context instead of as an abstract list entry.
function RoutePreview({ url, route, note }: { url: string; route: string; note?: string }) {
  return (
    <div>
      <div className="eyebrow mb-2">
        Preview{note ? ` — ${note}` : ""}
      </div>
      <div className="relative h-[420px] overflow-hidden rounded-lg border bg-background">
        <iframe
          src={url}
          title={`Preview of ${route}`}
          loading="lazy"
          tabIndex={-1}
          aria-hidden
          className="pointer-events-none h-[200%] w-[200%] origin-top-left scale-50 border-0"
        />
      </div>
      <p className="mt-1.5 font-mono text-[11px] text-muted-foreground">{route}</p>
    </div>
  );
}

// ── Detail panel pieces ──────────────────────────────────────────────────────

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border bg-muted/30 p-3">
      <div className="font-serif text-[22px] leading-none tracking-tight">
        {value}
      </div>
      <div className="mt-1.5 text-[11px] text-muted-foreground">{label}</div>
    </div>
  );
}

function FileList({ title, files }: { title: string; files: string[] }) {
  if (files.length === 0) return null;
  return (
    <div>
      <div className="eyebrow mb-2">{title}</div>
      <div className="max-h-56 overflow-y-auto rounded-lg border">
        {files.map((file) => (
          <div
            key={file}
            className="border-b px-3 py-1.5 font-mono text-[11px] text-muted-foreground last:border-b-0"
          >
            {file}
          </div>
        ))}
      </div>
    </div>
  );
}

function TokenSwatches({ entry }: { entry: InventoryEntry }) {
  if (!entry.tokens) return null;
  const isColor = entry.id === "tokens-color";
  return (
    <div>
      <div className="eyebrow mb-2">Tokens</div>
      <div className="overflow-hidden rounded-lg border">
        {entry.tokens.map((token) => (
          <div
            key={token.name}
            className="flex items-center gap-3 border-b px-3 py-2 last:border-b-0"
          >
            {isColor ? (
              <span
                className="size-4 shrink-0 rounded-full border"
                style={{ backgroundColor: token.value }}
                aria-hidden
              />
            ) : null}
            <span className="font-mono text-[12px]">{token.name}</span>
            <span className="ml-auto truncate font-mono text-[11px] text-muted-foreground">
              {token.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function VersionHistory({ entry }: { entry: InventoryEntry }) {
  const history =
    entry.history ?? [
      {
        version: entry.version,
        date: "2026-06-03",
        author: "Leo Cantarelli",
        note: "Initial release.",
      },
    ];

  return (
    <div>
      <div className="eyebrow mb-2">Version history</div>
      <ol className="flex flex-col">
        {history.map((item, index) => (
          <li key={item.version} className="relative flex gap-3 pb-4 last:pb-0">
            <span className="flex flex-col items-center">
              <span
                className={cn(
                  "mt-1 size-2 shrink-0 rounded-full",
                  index === 0 ? "bg-primary" : "bg-border"
                )}
                aria-hidden
              />
              {index < history.length - 1 ? (
                <span className="mt-1 w-px flex-1 bg-border" aria-hidden />
              ) : null}
            </span>
            <div className="min-w-0 pb-0.5">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="text-[12.5px] font-medium">v{item.version}</span>
                <span className="text-[11px] text-muted-foreground">
                  {item.date} · {item.author}
                </span>
              </div>
              <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted-foreground">
                {item.note}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function ComponentDetail({
  entry,
  usage,
  pages,
  contextPage,
}: {
  entry: InventoryEntry;
  usage?: ComponentUsage;
  pages: PageEntry[];
  contextPage?: PageEntry;
}) {
  const consumers = usage?.consumers ?? [];
  const pageConsumers = consumers.filter((file) => file.startsWith("src/app/"));
  const componentConsumers = consumers.filter(
    (file) => !file.startsWith("src/app/")
  );
  const usedOnRoutes = pages.filter((page) => page.uses.includes(entry.id));
  const specimen = LiveSpecimen({ entry }) ?? getAppSpecimen(entry.id);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="title-serif text-[24px] leading-tight">{entry.name}</h2>
          <Badge variant="secondary">{LEVEL_LABELS[entry.level]}</Badge>
          <Badge variant="outline">v{entry.version}</Badge>
          {entry.status !== "stable" ? (
            <Badge variant="outline" className="capitalize">
              {entry.status}
            </Badge>
          ) : null}
        </div>
        <p className="measure mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
          {entry.description}
        </p>
        <p className="mt-2 font-mono text-[11.5px] text-muted-foreground">
          {entry.path}
        </p>
      </div>

      {entry.tokens ? (
        <TokenSwatches entry={entry} />
      ) : (
        <>
          {specimen ? (
            <Card className="max-h-[540px] gap-0 overflow-auto bg-muted/20 p-4">
              {specimen}
            </Card>
          ) : contextPage?.previewUrl ? (
            // Page-owning components (canvases, shells, overlays) can't mount
            // twice, so show them live inside the route they own.
            <div>
              <RoutePreview
                url={contextPage.previewUrl}
                route={contextPage.route}
                note="live, in context"
              />
              <p className="mt-1.5 flex items-center justify-between gap-3 text-[12px] text-muted-foreground">
                This component drives the view above.
                <a
                  href={contextPage.previewUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="shrink-0 text-foreground underline underline-offset-2"
                >
                  Open full page
                </a>
              </p>
            </div>
          ) : null}

          {entry.variants && !specimen ? (
            <div>
              <div className="eyebrow mb-2">Variants</div>
              <div className="flex flex-wrap gap-1.5">
                {entry.variants.map((variant) => (
                  <Badge key={variant} variant="outline">
                    {variant}
                  </Badge>
                ))}
              </div>
            </div>
          ) : null}

          {entry.sizes && entry.id !== "button" ? (
            <div>
              <div className="eyebrow mb-2">Sizes</div>
              <div className="flex flex-wrap gap-1.5">
                {entry.sizes.map((size) => (
                  <Badge key={size} variant="outline">
                    {size}
                  </Badge>
                ))}
              </div>
            </div>
          ) : null}

          {usage ? (
            <div>
              <div className="eyebrow mb-2">Usage</div>
              <div className="grid gap-3 sm:grid-cols-3">
                <Stat label="Importing files" value={consumers.length} />
                <Stat label="Rendered instances" value={usage.instances} />
                <Stat label="Pages reached" value={usedOnRoutes.length || pageConsumers.length} />
              </div>
            </div>
          ) : null}

          <FileList title="Used by pages" files={pageConsumers} />
          <FileList title="Used by components" files={componentConsumers} />
        </>
      )}

      <VersionHistory entry={entry} />
    </div>
  );
}

function PageDetail({
  page,
  entries,
  onSelect,
}: {
  page: PageEntry;
  entries: InventoryEntry[];
  onSelect: (id: string) => void;
}) {
  const byId = new Map(entries.map((entry) => [entry.id, entry]));
  const used = page.uses
    .map((id) => byId.get(id))
    .filter((entry): entry is InventoryEntry => Boolean(entry));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="title-serif text-[24px] leading-tight">{page.route}</h2>
          <Badge variant="secondary">Page</Badge>
        </div>
        <p className="measure mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
          Routable artifact. Pages wire data into templates and organisms and
          must not define new visual styling — push new visuals down a level.
        </p>
        <p className="mt-2 font-mono text-[11.5px] text-muted-foreground">
          {page.path}
        </p>
      </div>

      {page.previewUrl ? (
        <RoutePreview url={page.previewUrl} route={page.route} />
      ) : null}

      <div>
        <div className="eyebrow mb-2">Usage</div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Catalogued components used" value={used.length} />
        </div>
      </div>

      {used.length > 0 ? (
        <div>
          <div className="eyebrow mb-2">Composed from</div>
          <div className="overflow-hidden rounded-lg border">
            {used.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => onSelect(entry.id)}
                className="flex w-full items-center gap-2 border-b px-3 py-2 text-left transition-colors last:border-b-0 hover:bg-muted"
              >
                <span className="text-[12.5px] font-medium">{entry.name}</span>
                <span className="text-[11px] text-muted-foreground">
                  {LEVEL_LABELS[entry.level]}
                </span>
                <span className="ml-auto font-mono text-[11px] text-muted-foreground">
                  v{entry.version}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}

// ── Main registry ────────────────────────────────────────────────────────────

export function ComponentInventory({
  entries,
  usage,
  pages,
}: {
  entries: InventoryEntry[];
  usage: Record<string, ComponentUsage>;
  pages: PageEntry[];
}) {
  const [selection, setSelection] = useState<Selection>({
    kind: "component",
    id: "button",
  });
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<Set<ComponentLevel>>(new Set());

  const toggleLevel = (level: ComponentLevel) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(level)) next.delete(level);
      else next.add(level);
      return next;
    });

  const normalizedQuery = query.trim().toLowerCase();

  const grouped = useMemo(() => {
    const groups = new Map<ComponentLevel, InventoryEntry[]>();
    for (const level of LEVEL_ORDER) groups.set(level, []);
    for (const entry of entries) {
      if (
        normalizedQuery &&
        !entry.name.toLowerCase().includes(normalizedQuery)
      ) {
        continue;
      }
      groups.get(entry.level)?.push(entry);
    }
    for (const list of groups.values()) {
      list.sort((a, b) => a.name.localeCompare(b.name));
    }
    return groups;
  }, [entries, normalizedQuery]);

  const filteredPages = useMemo(
    () =>
      normalizedQuery
        ? pages.filter((page) =>
            page.route.toLowerCase().includes(normalizedQuery)
          )
        : pages,
    [pages, normalizedQuery]
  );

  const selectedEntry =
    selection.kind === "component"
      ? entries.find((entry) => entry.id === selection.id)
      : undefined;
  const selectedPage =
    selection.kind === "page"
      ? pages.find((page) => page.route === selection.route)
      : undefined;

  // Walks the consumer graph upwards (component → importing components →
  // pages) to find a loadable route where the selected component actually
  // appears, so composed components get a real in-context preview.
  const contextPage = useMemo(() => {
    if (!selectedEntry) return undefined;

    const pathToId = new Map(entries.map((entry) => [entry.path, entry.id]));
    const pageByPath = new Map(pages.map((page) => [page.path, page]));

    const queue = [selectedEntry.id];
    const seen = new Set(queue);

    while (queue.length > 0) {
      const id = queue.shift() as string;
      const consumers = usage[id]?.consumers ?? [];

      for (const file of consumers) {
        const page = pageByPath.get(file);
        if (page?.previewUrl) return page;
      }
      for (const file of consumers) {
        const consumerId = pathToId.get(file);
        if (consumerId && !seen.has(consumerId)) {
          seen.add(consumerId);
          queue.push(consumerId);
        }
      }
    }
    return undefined;
  }, [selectedEntry, entries, pages, usage]);

  const itemClass = (active: boolean) =>
    cn(
      "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] transition-colors",
      active
        ? "bg-muted font-medium text-foreground"
        : "text-muted-foreground hover:bg-muted hover:text-foreground"
    );

  return (
    <div className="flex flex-col gap-6 lg:grid lg:grid-cols-[248px_1fr] lg:items-start">
      {/* Left — grouped registry list */}
      <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pr-1">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filter components"
            className="h-8 pl-8 text-[12.5px]"
            aria-label="Filter components"
          />
        </div>

        {LEVEL_ORDER.map((level) => {
          const items = grouped.get(level) ?? [];
          const isPages = level === "pages";
          const count = isPages ? filteredPages.length : items.length;
          if (count === 0 && normalizedQuery) return null;

          // While filtering, show every matching group open so results are
          // never hidden behind a collapsed header.
          const isOpen = normalizedQuery ? true : expanded.has(level);

          return (
            <div key={level}>
              <button
                type="button"
                onClick={() => toggleLevel(level)}
                aria-expanded={isOpen}
                className="eyebrow flex w-full items-center gap-1 rounded-lg px-2.5 pb-1 pt-0.5 text-left transition-colors hover:text-foreground"
              >
                <ChevronRight
                  className={cn(
                    "size-3 shrink-0 transition-transform duration-150",
                    isOpen && "rotate-90"
                  )}
                  aria-hidden
                />
                {LEVEL_LABELS[level]}
                <span className="ml-auto font-sans text-[10px] normal-case tracking-normal text-muted-foreground/70">
                  {count}
                </span>
              </button>
              {!isOpen ? null : (
              <nav className="space-y-0.5">
                {isPages
                  ? filteredPages.map((page) => (
                      <button
                        key={page.route}
                        type="button"
                        onClick={() =>
                          setSelection({ kind: "page", route: page.route })
                        }
                        className={itemClass(
                          selection.kind === "page" &&
                            selection.route === page.route
                        )}
                      >
                        <span className="truncate font-mono text-[11.5px]">
                          {page.route}
                        </span>
                        <span className="ml-auto shrink-0 text-[10.5px] text-muted-foreground/70">
                          {page.uses.length}
                        </span>
                      </button>
                    ))
                  : items.map((entry) => {
                      const entryUsage = usage[entry.id];
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() =>
                            setSelection({ kind: "component", id: entry.id })
                          }
                          className={itemClass(
                            selection.kind === "component" &&
                              selection.id === entry.id
                          )}
                        >
                          <span className="truncate">{entry.name}</span>
                          {entryUsage ? (
                            <span className="ml-auto shrink-0 text-[10.5px] text-muted-foreground/70">
                              {entryUsage.consumers.length}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
              </nav>
              )}
            </div>
          );
        })}
      </aside>

      {/* Right — detail panel */}
      <Card className="gap-0 p-6">
        {selectedEntry ? (
          <>
            <p className="mb-5 border-b pb-3 text-[12px] text-muted-foreground">
              {LEVEL_SUMMARIES[selectedEntry.level]}
            </p>
            <ComponentDetail
              entry={selectedEntry}
              usage={usage[selectedEntry.id]}
              pages={pages}
              contextPage={contextPage}
            />
          </>
        ) : selectedPage ? (
          <>
            <p className="mb-5 border-b pb-3 text-[12px] text-muted-foreground">
              {LEVEL_SUMMARIES.pages}
            </p>
            <PageDetail
              page={selectedPage}
              entries={entries}
              onSelect={(id) => setSelection({ kind: "component", id })}
            />
          </>
        ) : (
          <p className="text-[13px] text-muted-foreground">
            Select a component from the list.
          </p>
        )}
      </Card>
    </div>
  );
}
