"use client";

import { useState } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getAutomaticAcronym } from "@/lib/data";

const ACRONYM_MIN = 2;
const ACRONYM_MAX = 3;

// Keeps the acronym to A–Z/0–9 and within the 2–3 character bound, matching the
// stored Project.acronym contract.
function sanitizeAcronym(value: string) {
  return value
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, ACRONYM_MAX);
}

export function NewProjectIdentityFields() {
  const [client, setClient] = useState("");
  const [project, setProject] = useState("");
  const [acronym, setAcronym] = useState("");
  // Once the user edits the acronym we stop auto-deriving it, so their override
  // is never clobbered by later name edits.
  const [acronymEdited, setAcronymEdited] = useState(false);

  const sourceName = project.trim() || client.trim();
  const autoAcronym = sourceName ? getAutomaticAcronym(sourceName) : "";
  const displayedAcronym = acronymEdited ? acronym : autoAcronym;
  const tooShort =
    acronymEdited && acronym.length > 0 && acronym.length < ACRONYM_MIN;

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="client">Client name</Label>
          <Input
            id="client"
            name="client"
            placeholder="e.g. Northwind Traders Pty Ltd"
            value={client}
            onChange={(event) => setClient(event.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="project">Project name</Label>
          <Input
            id="project"
            name="project"
            placeholder="Defaults to client name"
            value={project}
            onChange={(event) => setProject(event.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="acronym">Project acronym</Label>
          <Input
            id="acronym"
            name="acronym"
            placeholder="Auto"
            maxLength={ACRONYM_MAX}
            aria-invalid={tooShort || undefined}
            value={displayedAcronym}
            onChange={(event) => {
              setAcronymEdited(true);
              setAcronym(sanitizeAcronym(event.target.value));
            }}
            className="w-24 uppercase tracking-wider"
          />
          <p className="text-[12.5px] text-muted-foreground">
            {tooShort
              ? `Use ${ACRONYM_MIN}–${ACRONYM_MAX} characters.`
              : `Auto-generated from the name, ${ACRONYM_MIN}–${ACRONYM_MAX} characters. Edit to override.`}
          </p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="invite">Invite client admin</Label>
          <Input id="invite" name="invite" type="email" placeholder="admin@client.com" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="lead">TBN lead</Label>
          <Input id="lead" name="lead" placeholder="Vanessa P." />
        </div>
      </div>
    </>
  );
}
