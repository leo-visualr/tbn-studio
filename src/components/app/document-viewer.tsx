"use client";

import { useEffect, useId, useState } from "react";
import {
  Download,
  Expand,
  FileText,
  Minimize2,
  Printer,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EditOnly } from "@/components/app/edit-gate";

export type DocumentSection = {
  heading: string;
  paragraphs?: string[];
  bullets?: { term?: string; text: string }[];
};

export type DocumentPageData = {
  sections: DocumentSection[];
};

export type DocumentMeta = {
  eyebrow: string;
  title: string;
  subtitle: string;
  date: string;
  participants: string;
  status: string;
  fileName: string;
  /** Footer label shown on every page, e.g. "Northwind Traders · Confidential". */
  confidentiality: string;
  /** Attribution line shown under the viewer. */
  attribution: string;
};

function DocumentPage({
  page,
  index,
  total,
  meta,
}: {
  page: DocumentPageData;
  index: number;
  total: number;
  meta: DocumentMeta;
}) {
  return (
    <article
      className="mx-auto w-full max-w-[760px] bg-card px-10 py-12 text-foreground ring-1 ring-foreground/10 sm:px-14 sm:py-16"
      style={{ aspectRatio: "1 / 1.414" }}
    >
      {index === 0 ? (
        <header className="mb-8 border-b border-foreground/10 pb-6">
          <div className="eyebrow mb-2">{meta.eyebrow}</div>
          <h1 className="title-serif text-[26px] leading-tight">{meta.title}</h1>
          <p className="mt-1.5 text-[13px] text-muted-foreground">{meta.subtitle}</p>
          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-1.5 text-[12px]">
            <div className="flex gap-1.5">
              <dt className="text-muted-foreground">Date</dt>
              <dd>{meta.date}</dd>
            </div>
            <div className="flex gap-1.5">
              <dt className="text-muted-foreground">Status</dt>
              <dd>{meta.status}</dd>
            </div>
            <div className="col-span-2 flex gap-1.5">
              <dt className="shrink-0 text-muted-foreground">Participants</dt>
              <dd>{meta.participants}</dd>
            </div>
          </dl>
        </header>
      ) : null}

      <div className="space-y-7">
        {page.sections.map((section, sectionIndex) => (
          <section key={`${sectionIndex}-${section.heading ?? "section"}`}>
            <h2 className="font-serif text-[17px] leading-tight">{section.heading}</h2>
            {section.paragraphs?.map((paragraph, i) => (
              <p key={i} className="mt-2 text-[13px] leading-relaxed text-foreground/85">
                {paragraph}
              </p>
            ))}
            {section.bullets ? (
              <ul className="mt-2.5 space-y-1.5">
                {section.bullets.map((bullet, i) => (
                  <li key={i} className="flex gap-2 text-[13px] leading-relaxed text-foreground/85">
                    <span className="mt-[7px] size-1 shrink-0 rounded-full bg-muted-foreground/60" />
                    <span>
                      {bullet.term ? (
                        <span className="font-medium text-foreground">{bullet.term} — </span>
                      ) : null}
                      {bullet.text}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
      </div>

      <footer className="mt-10 flex items-center justify-between border-t border-foreground/10 pt-4 text-[11px] text-muted-foreground">
        <span>{meta.confidentiality}</span>
        <span>
          {index + 1} of {total}
        </span>
      </footer>
    </article>
  );
}

export function DocumentViewer({
  meta,
  pages,
}: {
  meta: DocumentMeta;
  pages: DocumentPageData[];
}) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  // Stable id so multiple viewers on a page each target their own frame.
  const reactId = useId();
  const frameId = `document-viewer-frame-${reactId.replace(/:/g, "")}`;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const escapeHtml = (value: string) =>
      value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const pagesHtml = pages
      .map((page, index) => {
        const sections = page.sections
          .map((section) => {
            const paragraphs = (section.paragraphs ?? [])
              .map((p) => `<p>${escapeHtml(p)}</p>`)
              .join("");
            const bullets = section.bullets
              ? `<ul>${section.bullets
                  .map(
                    (b) =>
                      `<li>${b.term ? `<strong>${escapeHtml(b.term)} — </strong>` : ""}${escapeHtml(
                        b.text
                      )}</li>`
                  )
                  .join("")}</ul>`
              : "";
            return `<section><h2>${escapeHtml(
              section.heading
            )}</h2>${paragraphs}${bullets}</section>`;
          })
          .join("");

        const header =
          index === 0
            ? `<header>
                 <div class="eyebrow">${escapeHtml(meta.eyebrow)}</div>
                 <h1>${escapeHtml(meta.title)}</h1>
                 <p class="subtitle">${escapeHtml(meta.subtitle)}</p>
                 <dl>
                   <div><dt>Date</dt><dd>${escapeHtml(meta.date)}</dd></div>
                   <div><dt>Status</dt><dd>${escapeHtml(meta.status)}</dd></div>
                   <div><dt>Participants</dt><dd>${escapeHtml(meta.participants)}</dd></div>
                 </dl>
               </header>`
            : "";

        return `<article class="page">${header}${sections}
            <footer><span>${escapeHtml(meta.confidentiality)}</span><span>${
              index + 1
            } of ${pages.length}</span></footer>
          </article>`;
      })
      .join("");

    printWindow.document.write(`<!DOCTYPE html>
      <html>
        <head>
          <title>${escapeHtml(meta.fileName)}</title>
          <style>
            * { box-sizing: border-box; }
            body { font-family: Georgia, "Times New Roman", serif; color: #18181b; margin: 0; }
            .page { max-width: 760px; margin: 0 auto; padding: 48px 56px; page-break-after: always; }
            .page:last-child { page-break-after: auto; }
            header { border-bottom: 1px solid rgba(0,0,0,0.1); padding-bottom: 24px; margin-bottom: 32px; }
            .eyebrow { font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: #71717a; margin-bottom: 8px; }
            h1 { font-size: 26px; line-height: 1.2; margin: 0; }
            .subtitle { font-size: 13px; color: #71717a; margin: 6px 0 0; }
            dl { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 24px; font-size: 12px; margin-top: 16px; }
            dl div { display: flex; gap: 6px; }
            dl dt { color: #71717a; margin: 0; }
            dl dd { margin: 0; }
            section { margin-bottom: 28px; }
            h2 { font-size: 17px; line-height: 1.2; margin: 0 0 8px; }
            p { font-size: 13px; line-height: 1.6; color: rgba(24,24,27,0.85); margin: 0 0 8px; }
            ul { margin: 10px 0 0; padding-left: 18px; }
            li { font-size: 13px; line-height: 1.6; color: rgba(24,24,27,0.85); margin-bottom: 6px; }
            footer { display: flex; justify-content: space-between; border-top: 1px solid rgba(0,0,0,0.1); padding-top: 16px; margin-top: 40px; font-size: 11px; color: #71717a; }
          </style>
        </head>
        <body>${pagesHtml}</body>
      </html>`);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };

  const toggleFullscreen = () => {
    const frame = document.getElementById(frameId);
    if (!frame) return;
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else {
      void frame.requestFullscreen();
    }
  };

  useEffect(() => {
    function handleFullscreenChange() {
      setIsFullscreen(Boolean(document.fullscreenElement));
    }
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  return (
    <Card className="gap-0 overflow-hidden p-0 ring-[#E2E2E5]">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 border-b border-b-[#E2E2E5] bg-[#F9F9FA] px-4 py-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <FileText className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-medium">{meta.fileName}</div>
          <div className="truncate text-[11.5px] text-muted-foreground">
            {pages.length} pages · PDF document
          </div>
        </div>

        <div className="flex items-center gap-1">
          <EditOnly>
            <Button type="button" variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="size-3.5" />
              Print
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={handleDownload}>
              <Download className="size-3.5" />
              Download
            </Button>
          </EditOnly>
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label={isFullscreen ? "Exit fullscreen" : "View fullscreen"}
            title={isFullscreen ? "Exit fullscreen" : "View fullscreen"}
            onClick={toggleFullscreen}
          >
            {isFullscreen ? <Minimize2 className="size-3.5" /> : <Expand className="size-3.5" />}
          </Button>
        </div>
      </div>

      {/* Page viewer */}
      <div
        id={frameId}
        className={cn(
          "relative flex flex-col bg-background",
          isFullscreen
            ? "[&:fullscreen]:h-screen [&:fullscreen]:w-screen [&:fullscreen]:bg-background"
            : "max-h-[calc(100vh-13rem)] min-h-[520px]"
        )}
      >
        {isFullscreen && (
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label="Exit fullscreen"
            title="Exit fullscreen"
            className="absolute top-3 right-3 z-50 inline-flex size-9 items-center justify-center rounded-full border bg-background/95 text-muted-foreground shadow-sm backdrop-blur transition-colors hover:bg-muted hover:text-foreground"
          >
            <Minimize2 className="size-4" />
          </button>
        )}
        <div
          className="min-h-0 flex-1 overflow-auto bg-[#F0F0EF] px-4 py-6"
        >
          <div className="mx-auto flex w-full max-w-[760px] flex-col items-center gap-6">
            {pages.map((page, index) => (
              <div key={index} className="w-full">
                <DocumentPage page={page} index={index} total={pages.length} meta={meta} />
                {index < pages.length - 1 ? (
                  <div className="mt-2 text-center text-[11px] text-muted-foreground">
                    Page {index + 2}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Source attribution */}
      <div className="flex flex-wrap items-center gap-2 border-t px-4 py-2.5 text-[11.5px] text-muted-foreground">
        <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
          Generated
        </Badge>
        <span>{meta.attribution}</span>
      </div>
    </Card>
  );
}
