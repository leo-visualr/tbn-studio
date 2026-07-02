"use client";

import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export interface GenerationDocumentItem {
  id: string;
  title: string;
  type: string;
  description: string;
  required?: boolean;
  defaultIncluded?: boolean;
}

export function GenerationDocumentsPanel({
  documents,
}: {
  documents: GenerationDocumentItem[];
}) {
  const [included, setIncluded] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      documents.map((document) => [
        document.id,
        document.required || document.defaultIncluded !== false,
      ])
    )
  );
  const [query, setQuery] = useState("");
  const [activeType, setActiveType] = useState("All");
  const [showIncludedOnly, setShowIncludedOnly] = useState(false);
  const includedCount = documents.filter((document) => included[document.id]).length;
  const documentTypes = ["All", ...Array.from(new Set(documents.map((document) => document.type)))];
  const filteredDocuments = documents.filter((document) => {
    const normalizedQuery = query.trim().toLowerCase();
    const matchesQuery =
      normalizedQuery.length === 0 ||
      `${document.title} ${document.type} ${document.description}`
        .toLowerCase()
        .includes(normalizedQuery);
    const matchesType = activeType === "All" || document.type === activeType;
    const matchesIncluded = !showIncludedOnly || included[document.id];

    return matchesQuery && matchesType && matchesIncluded;
  });

  return (
    <Card className="gap-4 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="eyebrow mb-1">Documents to consume</div>
          <h2 className="font-serif text-[19px] leading-tight">Generation context</h2>
        </div>
        <Badge variant="secondary">
          {includedCount}/{documents.length}
        </Badge>
      </div>

      <div className="space-y-3">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Filter documents, comments, workflows..."
          className="h-8 text-[12.5px]"
        />
        <div className="flex flex-wrap gap-1.5">
          {documentTypes.map((type) => (
            <Button
              key={type}
              variant={activeType === type ? "default" : "outline"}
              size="sm"
              className="h-7 px-2 text-[11.5px]"
              onClick={() => setActiveType(type)}
            >
              {type}
            </Button>
          ))}
          <Button
            variant={showIncludedOnly ? "default" : "outline"}
            size="sm"
            className="h-7 px-2 text-[11.5px]"
            onClick={() => setShowIncludedOnly((value) => !value)}
          >
            Included only
          </Button>
        </div>
      </div>

      <div className="max-h-[420px] overflow-auto rounded-lg border">
        {filteredDocuments.map((document) => {
          const checked = included[document.id];

          return (
            <label
              key={document.id}
              className="flex cursor-pointer items-start gap-2 border-b p-2.5 transition-colors last:border-b-0 hover:bg-muted/35"
            >
              <input
                type="checkbox"
                checked={checked}
                disabled={document.required}
                onChange={(event) =>
                  setIncluded((current) => ({
                    ...current,
                    [document.id]: event.target.checked,
                  }))
                }
                className="mt-0.5 size-3.5 accent-foreground disabled:cursor-not-allowed"
              />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="truncate text-[12.5px] font-medium">{document.title}</span>
                  <Badge variant={document.required ? "default" : "outline"} className="shrink-0">
                    {document.required ? "Required" : document.type}
                  </Badge>
                </span>
                <span className="mt-0.5 block truncate text-[11.5px] text-muted-foreground">
                  {document.description}
                </span>
              </span>
            </label>
          );
        })}
        {filteredDocuments.length === 0 ? (
          <div className="p-4 text-center text-[12.5px] text-muted-foreground">
            No documents match the current filters.
          </div>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <span className="text-[11.5px] text-muted-foreground">
          Showing {filteredDocuments.length} of {documents.length}
        </span>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setIncluded(
                Object.fromEntries(documents.map((document) => [document.id, true]))
              )
            }
          >
            Select all
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              setIncluded(
                Object.fromEntries(
                  documents.map((document) => [document.id, Boolean(document.required)])
                )
              )
            }
          >
            Required only
          </Button>
        </div>
      </div>
    </Card>
  );
}
