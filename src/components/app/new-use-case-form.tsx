"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Plus, Sparkles, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type Status = "draft" | "in-review" | "approved" | "superseded";
type Priority = "P0" | "P1" | "P2";

const STATUS_OPTIONS: { value: Status; label: string }[] = [
  { value: "draft", label: "Draft" },
  { value: "in-review", label: "In review" },
  { value: "approved", label: "Approved" },
  { value: "superseded", label: "Superseded" },
];

const PRIORITY_OPTIONS: Priority[] = ["P0", "P1", "P2"];

// A stakeholder pairs a name with the concern they care about — the authoring
// guide is explicit that the *concern* is what makes the line useful.
type Stakeholder = { id: number; who: string; concern: string };
// Business rules are atomic and numbered; we keep an id for stable list keys
// and render the BR-N label from position.
type Rule = { id: number; text: string };
type OpenQuestion = { id: number; question: string; owner: string };

let counter = 0;
const nextId = () => ++counter;

/**
 * New Use Case authoring form.
 *
 * The structure mirrors the Brief template (front-matter + §1–7) and the
 * authoring guide: a live intake checklist enforces the "minimum bar" (a clear
 * §1, §3, §4 and §6), business rules are authored as atomic numbered lines, and
 * open questions carry an owner so they can actually be resolved.
 */
export function NewUseCaseForm({ projectId }: { projectId: string }) {
  const router = useRouter();
  const backHref = `/projects/${projectId}/foundation/use-cases-and-task-flows`;

  // Front-matter
  const [refId, setRefId] = useState("");
  const [title, setTitle] = useState("");
  const [status, setStatus] = useState<Status>("draft");
  const [priority, setPriority] = useState<Priority>("P1");
  const [owner, setOwner] = useState("");

  // §1 Summary & intent
  const [summary, setSummary] = useState("");
  const [storyRole, setStoryRole] = useState("");
  const [storyCapability, setStoryCapability] = useState("");
  const [storyOutcome, setStoryOutcome] = useState("");

  // §2 Goals & success metrics
  const [why, setWhy] = useState("");
  const [successSignal, setSuccessSignal] = useState("");

  // §3 Actors & stakeholders
  const [primaryActor, setPrimaryActor] = useState("");
  const [stakeholders, setStakeholders] = useState<Stakeholder[]>([
    { id: nextId(), who: "", concern: "" },
  ]);

  // §4 Scope
  const [inScope, setInScope] = useState("");
  const [outOfScope, setOutOfScope] = useState("");

  // §5 How it should work
  const [happyPath, setHappyPath] = useState("");
  const [keySituations, setKeySituations] = useState("");

  // §6 Business rules
  const [rules, setRules] = useState<Rule[]>([{ id: nextId(), text: "" }]);

  // §7 Open questions & assumptions
  const [openQuestions, setOpenQuestions] = useState<OpenQuestion[]>([
    { id: nextId(), question: "", owner: "" },
  ]);
  const [assumptions, setAssumptions] = useState("");

  // Related use cases (free-form refs, e.g. "UC-ORDER-001")
  const [related, setRelated] = useState<string[]>([]);
  const [relatedDraft, setRelatedDraft] = useState("");

  const filledStakeholders = stakeholders.filter((s) => s.who.trim() && s.concern.trim());
  const filledRules = rules.filter((r) => r.text.trim());
  const hasAndRule = filledRules.some((r) => /\band\b/i.test(r.text));
  const filledQuestions = openQuestions.filter((q) => q.question.trim());
  const ownedQuestions = filledQuestions.filter((q) => q.owner.trim());

  // The intake checklist: each item maps to a line in the authoring guide's
  // "quick intake checklist". `done` drives the visual tick; `required` marks
  // the minimum bar (§1, §3, §4, §6).
  const checklist = useMemo(() => {
    return [
      {
        id: "id-title",
        label: "A new id and a verb-phrase title",
        done: refId.trim().length > 0 && title.trim().length > 0,
        required: true,
      },
      {
        id: "summary",
        label: "§1 reads in plain language",
        done: summary.trim().length >= 40,
        required: true,
      },
      {
        id: "story",
        label: "A complete user-story anchor",
        done:
          storyRole.trim().length > 0 &&
          storyCapability.trim().length > 0 &&
          storyOutcome.trim().length > 0,
        required: true,
      },
      {
        id: "success",
        label: "§2 states an observable success signal",
        done: successSignal.trim().length > 0,
        required: false,
      },
      {
        id: "stakeholders",
        label: "§3 lists each stakeholder with their concern",
        done: primaryActor.trim().length > 0 && filledStakeholders.length > 0,
        required: true,
      },
      {
        id: "out-of-scope",
        label: "§4 has a real out-of-scope list",
        done: outOfScope.trim().length > 0,
        required: true,
      },
      {
        id: "rules",
        label: "§6 rules are atomic and numbered",
        done: filledRules.length > 0 && !hasAndRule,
        required: true,
      },
      {
        id: "questions",
        label: "§7 captures unknowns, each with an owner",
        done:
          filledQuestions.length === 0 ||
          ownedQuestions.length === filledQuestions.length,
        required: false,
      },
    ];
  }, [
    refId,
    title,
    summary,
    storyRole,
    storyCapability,
    storyOutcome,
    successSignal,
    primaryActor,
    filledStakeholders.length,
    outOfScope,
    filledRules.length,
    hasAndRule,
    filledQuestions.length,
    ownedQuestions.length,
  ]);

  const requiredItems = checklist.filter((c) => c.required);
  const requiredDone = requiredItems.filter((c) => c.done).length;
  const meetsMinimumBar = requiredDone === requiredItems.length;
  const totalDone = checklist.filter((c) => c.done).length;
  const progress = Math.round((totalDone / checklist.length) * 100);

  const addRelated = () => {
    const value = relatedDraft.trim().toUpperCase();
    if (!value || related.includes(value)) {
      setRelatedDraft("");
      return;
    }
    setRelated((prev) => [...prev, value]);
    setRelatedDraft("");
  };

  const handleSubmit = () => {
    if (!meetsMinimumBar) {
      toast.error("This brief doesn't clear the minimum bar yet.", {
        description:
          "Complete the required checklist items (§1, §3, §4 and §6) before submitting for review.",
      });
      return;
    }
    toast.success(`Brief ${refId || "draft"} created`, {
      description: `"${title}" is saved as ${
        STATUS_OPTIONS.find((s) => s.value === status)?.label ?? status
      } and ready for review.`,
    });
    router.push(backHref);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      {/* Authoring form ------------------------------------------------------ */}
      <div className="min-w-0 space-y-5">
        {/* Front-matter */}
        <Card className="gap-5 p-6">
          <SectionHeader
            n="—"
            title="Identity"
            hint="A new, unused id and a verb-phrase title."
          />
          <div className="grid gap-4 sm:grid-cols-[200px_1fr]">
            <Field label="Use case id" hint="e.g. UC-ORDER-008">
              <Input
                value={refId}
                onChange={(e) => setRefId(e.target.value)}
                placeholder="UC-XXXX-000"
                className="font-mono"
              />
            </Field>
            <Field label="Title" hint="A verb phrase">
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Apply a discount code at checkout"
              />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Status">
              <Select value={status} onValueChange={(v) => setStatus(v as Status)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_OPTIONS.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Priority">
              <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITY_OPTIONS.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
            <Field label="Owner">
              <Input
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
                placeholder="Your name"
              />
            </Field>
          </div>
        </Card>

        {/* §1 Summary & intent */}
        <Card className="gap-5 p-6">
          <SectionHeader
            n={1}
            title="Summary & intent"
            hint="Say what changes for the user, not how it's implemented."
          />
          <Field label="Summary" hint="One short paragraph, plain language.">
            <Textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={3}
              placeholder="Lets a shopper enter a promotional code during checkout to get a discount — the recalculated total must be correct and the code checked against all its limits."
            />
          </Field>
          <div className="rounded-lg border bg-muted/30 p-4">
            <div className="eyebrow mb-3">User-story anchor</div>
            <div className="flex flex-wrap items-center gap-2 text-[13.5px] leading-relaxed">
              <span className="font-medium text-muted-foreground">As a</span>
              <InlineInput value={storyRole} onChange={setStoryRole} placeholder="shopper" />
              <span className="font-medium text-muted-foreground">I want</span>
              <InlineInput
                value={storyCapability}
                onChange={setStoryCapability}
                placeholder="to enter a discount code at checkout"
                wide
              />
              <span className="font-medium text-muted-foreground">so that</span>
              <InlineInput
                value={storyOutcome}
                onChange={setStoryOutcome}
                placeholder="I pay the promised reduced price"
                wide
              />
              <span className="text-muted-foreground">.</span>
            </div>
          </div>
        </Card>

        {/* §2 Goals & success metrics */}
        <Card className="gap-5 p-6">
          <SectionHeader
            n={2}
            title="Goals & success metrics"
            hint="Name the outcome and how you'd know it worked."
          />
          <Field label="Why we're building this" hint="The business outcome we're after.">
            <Textarea
              value={why}
              onChange={(e) => setWhy(e.target.value)}
              rows={2}
              placeholder="Support marketing campaigns and recover abandoned carts without leaking revenue."
            />
          </Field>
          <Field label="How we'll know it worked" hint="The observable success signal.">
            <Textarea
              value={successSignal}
              onChange={(e) => setSuccessSignal(e.target.value)}
              rows={2}
              placeholder="Valid codes apply with a correct total; no code is ever honoured outside its configured limits."
            />
          </Field>
        </Card>

        {/* §3 Actors & stakeholders */}
        <Card className="gap-5 p-6">
          <SectionHeader
            n={3}
            title="Actors & stakeholders"
            hint="For each stakeholder, write the concern — not just the name."
          />
          <Field label="Primary actor" hint="Who uses this.">
            <Input
              value={primaryActor}
              onChange={(e) => setPrimaryActor(e.target.value)}
              placeholder="Shopper (guest or logged-in)"
            />
          </Field>
          <div>
            <div className="mb-2 flex items-center justify-between">
              <Label>Stakeholders & their concern</Label>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() =>
                  setStakeholders((prev) => [...prev, { id: nextId(), who: "", concern: "" }])
                }
              >
                <Plus />
                Add
              </Button>
            </div>
            <div className="space-y-2">
              {stakeholders.map((s) => (
                <div key={s.id} className="flex items-start gap-2">
                  <Input
                    value={s.who}
                    onChange={(e) =>
                      setStakeholders((prev) =>
                        prev.map((x) => (x.id === s.id ? { ...x, who: e.target.value } : x))
                      )
                    }
                    placeholder="Finance"
                    className="w-36 shrink-0"
                  />
                  <Input
                    value={s.concern}
                    onChange={(e) =>
                      setStakeholders((prev) =>
                        prev.map((x) =>
                          x.id === s.id ? { ...x, concern: e.target.value } : x
                        )
                      )
                    }
                    placeholder="Discount abuse must be prevented"
                  />
                  <RemoveButton
                    onClick={() =>
                      setStakeholders((prev) =>
                        prev.length > 1 ? prev.filter((x) => x.id !== s.id) : prev
                      )
                    }
                    disabled={stakeholders.length <= 1}
                    label="Remove stakeholder"
                  />
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* §4 Scope */}
        <Card className="gap-5 p-6">
          <SectionHeader
            n={4}
            title="Scope"
            hint="The out-of-scope list does the heavy lifting. Be generous."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="In scope" hint="One item per line.">
              <Textarea
                value={inScope}
                onChange={(e) => setInScope(e.target.value)}
                rows={5}
                placeholder={"Entering, validating and applying a single code\nRecalculating the order summary\nClear feedback to the shopper"}
              />
            </Field>
            <Field label="Out of scope" hint="One item per line. Name the adjacent things.">
              <Textarea
                value={outOfScope}
                onChange={(e) => setOutOfScope(e.target.value)}
                rows={5}
                placeholder={"Creating / editing codes (admin)\nAutomatic promotions\nGift cards, store credit, loyalty points\nTax calculation itself"}
              />
            </Field>
          </div>
        </Card>

        {/* §5 How it should work */}
        <Card className="gap-5 p-6">
          <SectionHeader
            n={5}
            title="How it should work"
            hint="The normal path as a short story, then the situations that branch off it."
          />
          <Field label="Happy path" hint="A short numbered story, one step per line.">
            <Textarea
              value={happyPath}
              onChange={(e) => setHappyPath(e.target.value)}
              rows={4}
              placeholder={"Shopper enters a code\nThe system checks it against the rules\nThe discount is calculated on eligible items\nThe order summary updates with the new total"}
            />
          </Field>
          <Field
            label="Key situations to handle"
            hint="What should happen when things aren't normal. One per line."
          >
            <Textarea
              value={keySituations}
              onChange={(e) => setKeySituations(e.target.value)}
              rows={3}
              placeholder={"Code is expired or not yet active\nCart doesn't meet the minimum spend\nCart is edited after a code is applied"}
            />
          </Field>
        </Card>

        {/* §6 Business rules */}
        <Card className="gap-5 p-6">
          <SectionHeader
            n={6}
            title="Business rules"
            hint="One rule per line, each independently true or false. If you write “and”, it's probably two rules."
          />
          <div className="space-y-2">
            {rules.map((rule, index) => {
              const flagged = rule.text.trim().length > 0 && /\band\b/i.test(rule.text);
              return (
                <div key={rule.id} className="flex items-start gap-2">
                  <span className="mt-2 w-10 shrink-0 font-mono text-[11px] text-muted-foreground">
                    BR-{index + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Input
                      value={rule.text}
                      onChange={(e) =>
                        setRules((prev) =>
                          prev.map((x) =>
                            x.id === rule.id ? { ...x, text: e.target.value } : x
                          )
                        )
                      }
                      placeholder="The code must exist and be active."
                      className={cn(flagged && "border-amber-400/70")}
                    />
                    {flagged ? (
                      <p className="mt-1 text-[11.5px] text-amber-600">
                        This rule contains “and” — consider splitting it into atomic rules.
                      </p>
                    ) : null}
                  </div>
                  <RemoveButton
                    onClick={() =>
                      setRules((prev) =>
                        prev.length > 1 ? prev.filter((x) => x.id !== rule.id) : prev
                      )
                    }
                    disabled={rules.length <= 1}
                    label={`Remove BR-${index + 1}`}
                  />
                </div>
              );
            })}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-fit"
            onClick={() => setRules((prev) => [...prev, { id: nextId(), text: "" }])}
          >
            <Plus />
            Add rule
          </Button>
        </Card>

        {/* §7 Open questions & decisions */}
        <Card className="gap-5 p-6">
          <SectionHeader
            n={7}
            title="Open questions & decisions"
            hint="Write the question and who can answer it. An unowned question doesn't get resolved."
          />
          <div>
            <div className="mb-2 flex items-center justify-between">
              <Label>Open questions</Label>
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() =>
                  setOpenQuestions((prev) => [
                    ...prev,
                    { id: nextId(), question: "", owner: "" },
                  ])
                }
              >
                <Plus />
                Add
              </Button>
            </div>
            <div className="space-y-2">
              {openQuestions.map((q) => (
                <div key={q.id} className="flex items-start gap-2">
                  <Input
                    value={q.question}
                    onChange={(e) =>
                      setOpenQuestions((prev) =>
                        prev.map((x) =>
                          x.id === q.id ? { ...x, question: e.target.value } : x
                        )
                      )
                    }
                    placeholder="Is free shipping a code, or an automatic promo?"
                  />
                  <Input
                    value={q.owner}
                    onChange={(e) =>
                      setOpenQuestions((prev) =>
                        prev.map((x) =>
                          x.id === q.id ? { ...x, owner: e.target.value } : x
                        )
                      )
                    }
                    placeholder="Owner"
                    className="w-36 shrink-0"
                  />
                  <RemoveButton
                    onClick={() =>
                      setOpenQuestions((prev) =>
                        prev.length > 1 ? prev.filter((x) => x.id !== q.id) : prev
                      )
                    }
                    disabled={openQuestions.length <= 1}
                    label="Remove question"
                  />
                </div>
              ))}
            </div>
          </div>
          <Field label="Assumptions" hint="What we're treating as true until told otherwise.">
            <Textarea
              value={assumptions}
              onChange={(e) => setAssumptions(e.target.value)}
              rows={2}
              placeholder="For guests, per-customer limits are enforced at order placement via email match."
            />
          </Field>
        </Card>

        {/* Related use cases */}
        <Card className="gap-4 p-6">
          <SectionHeader
            n="—"
            title="Related use cases"
            hint="List the use cases this one touches."
          />
          <div className="flex flex-wrap items-center gap-2">
            {related.map((ref) => (
              <Badge key={ref} variant="outline" className="gap-1 font-mono">
                {ref}
                <button
                  type="button"
                  onClick={() => setRelated((prev) => prev.filter((r) => r !== ref))}
                  aria-label={`Remove ${ref}`}
                  className="rounded-full text-muted-foreground transition-colors hover:text-foreground"
                >
                  <X className="size-3" />
                </button>
              </Badge>
            ))}
            <div className="flex items-center gap-1.5">
              <Input
                value={relatedDraft}
                onChange={(e) => setRelatedDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addRelated();
                  }
                }}
                placeholder="UC-ORDER-001"
                className="h-7 w-40 font-mono text-[12px]"
              />
              <Button type="button" variant="ghost" size="xs" onClick={addRelated}>
                Add
              </Button>
            </div>
          </div>
        </Card>

        <div className="flex flex-wrap items-center gap-2 pb-2">
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href={backHref} />}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit}>Create brief</Button>
          {!meetsMinimumBar ? (
            <span className="text-[12.5px] text-muted-foreground">
              {requiredItems.length - requiredDone} required{" "}
              {requiredItems.length - requiredDone === 1 ? "item" : "items"} left before
              review.
            </span>
          ) : null}
        </div>
      </div>

      {/* Intake checklist (sticky) ------------------------------------------ */}
      <aside className="lg:sticky lg:top-4 lg:self-start">
        <Card className="gap-4 p-5">
          <div>
            <div className="eyebrow mb-1">Intake checklist</div>
            <h3 className="font-serif text-[17px] leading-tight">
              The minimum bar
            </h3>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
              A brief must clear these before it can enter a productive review. The
              required items are §1, §3, §4 and §6.
            </p>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between text-[12px]">
              <span className="text-muted-foreground">Progress</span>
              <span className="font-medium tabular-nums">
                {totalDone}/{checklist.length}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <div
                className={cn(
                  "h-full rounded-full transition-all",
                  meetsMinimumBar ? "bg-emerald-500" : "bg-primary"
                )}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          <ul className="space-y-2">
            {checklist.map((item) => (
              <li key={item.id} className="flex items-start gap-2.5 text-[12.5px]">
                <span
                  className={cn(
                    "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full ring-1 transition-colors",
                    item.done
                      ? "bg-emerald-500 text-white ring-emerald-500"
                      : "bg-background text-transparent ring-border"
                  )}
                >
                  <Check className="size-3" />
                </span>
                <span
                  className={cn(
                    "leading-snug",
                    item.done ? "text-muted-foreground line-through" : "text-foreground/90"
                  )}
                >
                  {item.label}
                  {item.required ? (
                    <span className="ml-1 align-middle text-[10px] font-medium uppercase tracking-wide text-muted-foreground/70">
                      req
                    </span>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>

          <div
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2.5 text-[12.5px] font-medium",
              meetsMinimumBar
                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200"
                : "bg-muted/50 text-muted-foreground"
            )}
          >
            {meetsMinimumBar ? (
              <>
                <Check className="size-4 shrink-0" />
                Ready for review
              </>
            ) : (
              <>
                <Sparkles className="size-4 shrink-0 opacity-70" />
                Clearing the minimum bar
              </>
            )}
          </div>
        </Card>

        <Card className="mt-4 gap-2 p-5">
          <div className="eyebrow">What you don't need to provide</div>
          <p className="text-[12.5px] leading-relaxed text-muted-foreground">
            No data models, API contracts, UI specs, or acceptance tests — those are
            derived into the Build Spec. Your job is to make the intent and the rules
            unambiguous. If the rules are right, the spec follows.
          </p>
        </Card>
      </aside>
    </div>
  );
}

function SectionHeader({
  n,
  title,
  hint,
}: {
  n: number | string;
  title: string;
  hint?: string;
}) {
  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="font-mono text-[11px] tabular-nums text-muted-foreground/60">
          {typeof n === "number" ? String(n).padStart(2, "0") : n}
        </span>
        <h2 className="font-serif text-[18px] font-medium leading-tight">{title}</h2>
      </div>
      {hint ? (
        <p className="mt-1 max-w-[60ch] text-[12.5px] leading-relaxed text-muted-foreground">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {hint ? <p className="text-[12px] text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function InlineInput({
  value,
  onChange,
  placeholder,
  wide,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  wide?: boolean;
}) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={cn(
        "min-w-0 rounded-md border-b border-dashed border-border bg-transparent px-1 py-0.5 text-[13.5px] font-medium text-foreground outline-none transition-colors placeholder:font-normal placeholder:text-muted-foreground/60 focus-visible:border-ring focus-visible:border-solid",
        wide ? "flex-1 basis-48" : "w-32"
      )}
    />
  );
}

function RemoveButton({
  onClick,
  disabled,
  label,
}: {
  onClick: () => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-30"
    >
      <Trash2 className="size-3.5" />
    </button>
  );
}
