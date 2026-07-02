"use client";

import Image from "next/image";
import {
  Target,
  MapPin,
  TriangleAlert,
  Lightbulb,
  type LucideIcon,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ContextSheetsDocument } from "@/components/app/context-sheets-document";
import {
  MERIDIAN_PERSONAS,
  type MeridianPersona,
  type PersonaDetailKind,
} from "@/lib/meridian-personas";

const DETAIL_ICON: Record<PersonaDetailKind, LucideIcon> = {
  goals: Target,
  context: MapPin,
  frustrations: TriangleAlert,
  implications: Lightbulb,
};

function PersonaCard({ persona }: { persona: MeridianPersona }) {
  return (
    <Card
      className="group/persona gap-0 overflow-hidden p-0 transition-shadow hover:ring-foreground/20"
      style={{ "--persona-accent": persona.accent } as React.CSSProperties}
    >
      {/* Header: initials avatar, name/role, priority and audience */}
      <div
        className="relative flex items-start gap-4 p-5"
        style={{
          backgroundColor: "color-mix(in oklab, var(--persona-accent) 8%, var(--color-card))",
        }}
      >
        <Image
          src={persona.image}
          alt={`Portrait of ${persona.name}`}
          width={56}
          height={56}
          className="size-14 shrink-0 rounded-full object-cover object-top ring-1 ring-foreground/10"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-serif text-[22px] leading-none tracking-tight">
              {persona.name}
            </h3>
            <span
              className="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-medium text-white"
              style={{
                backgroundColor: "color-mix(in oklab, var(--persona-accent) 80%, black 6%)",
              }}
            >
              P{persona.priority}
            </span>
          </div>
          <p className="mt-1.5 text-[13px] font-medium leading-snug text-muted-foreground">
            {persona.role}
          </p>
        </div>
      </div>

      {/* Hero quote: the emotional core, set as an editorial pull-quote */}
      <figure className="relative overflow-hidden border-y px-5 pb-5 pt-7">
        <span
          aria-hidden
          className="pointer-events-none absolute -top-3 left-3 select-none font-serif text-[68px] leading-none"
          style={{ color: "color-mix(in oklab, var(--persona-accent) 30%, transparent)" }}
        >
          &ldquo;
        </span>
        <blockquote className="relative font-serif text-[17px] leading-[1.45] tracking-tight text-foreground">
          {persona.quote}
        </blockquote>
        <figcaption
          className="mt-3 h-px w-10"
          style={{ backgroundColor: "color-mix(in oklab, var(--persona-accent) 55%, transparent)" }}
        />
      </figure>

      {/* Summary */}
      <p className="px-5 pt-4 text-[12.5px] leading-relaxed text-muted-foreground">
        {persona.summary}
      </p>

      {/* Details */}
      <div className="mt-4 space-y-3 px-5">
        {persona.details.map((detail) => {
          const Icon = DETAIL_ICON[detail.kind];
          return (
            <div key={detail.label} className="flex gap-2.5">
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                <Icon className="size-3.5" />
              </span>
              <div className="min-w-0">
                <div className="eyebrow">{detail.label}</div>
                <p className="mt-0.5 text-[12.5px] leading-snug text-foreground/85">
                  {detail.text}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tags */}
      <div className="mt-4 flex flex-wrap gap-1.5 border-t bg-muted/20 px-5 py-3">
        {persona.tags.map((tag) => (
          <Badge key={tag} variant="outline" className="px-1.5 py-0 text-[10.5px]">
            {tag}
          </Badge>
        ))}
      </div>
    </Card>
  );
}

export function PersonasDocument() {
  return (
    <ContextSheetsDocument
      sheetCount={MERIDIAN_PERSONAS.length}
      fileName="Meridian_Kitchenware_User_Personas.pdf"
      subtitle={`${MERIDIAN_PERSONAS.length} personas · the retail and trade buyers behind the user journeys`}
      attribution="Synthesised from the approved Context Sheets, stakeholder interviews and the customer survey findings. Each persona anchors a mapped user journey. Design effort follows priority: Hannah first, then Theo, then Mara."
    >
      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        {MERIDIAN_PERSONAS.map((persona) => (
          <PersonaCard key={persona.id} persona={persona} />
        ))}
      </div>
    </ContextSheetsDocument>
  );
}
