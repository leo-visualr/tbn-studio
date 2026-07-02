"use client";

import { useEffect, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import {
  Check,
  ChevronDown,
  ChevronRight,
  CircleDot,
  Copy,
  FileText,
  Pencil,
  Plus,
  Search,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";

import { AppShell } from "@/components/app/app-shell";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Textarea } from "@/components/ui/textarea";
import {
  TBNOS_ACTIVITY_MODELS,
  UXUI_PHASES,
  LLM_PROVIDERS,
  DEFAULT_LLM_MODEL_ID,
  getLlmModelLabel,
  type TbnosActivityModel,
} from "@/lib/data";
import { type ChangeEntry } from "@/components/app/change-log-timeline";
import { HistoryCard, type HistoryVersionEntry } from "@/components/app/history-card";
import { cn } from "@/lib/utils";

const MODEL_VERSIONS: HistoryVersionEntry[] = [
  {
    version: "v3",
    title: "Activity model",
    summary: "Tightened artifacts and added the Skill MD guidance for reviewers.",
    author: "Vanessa P.",
    time: "2h ago",
    status: "Approved",
    current: true,
  },
  {
    version: "v2",
    title: "Activity model",
    summary: "Added prerequisites and refreshed the expected artifacts list.",
    author: "Tom Sawyer",
    time: "Yesterday",
    status: "Not approved",
  },
  {
    version: "v1",
    title: "Activity model",
    summary: "First version of the shared activity model from the default template.",
    author: "TBN Studio",
    time: "3d ago",
    status: "Not approved",
  },
];

const MODEL_STATUS_OPTIONS = ["Approved", "Waiting approval", "Not approved"] as const;

const MODEL_CHANGE_LOG: ChangeEntry[] = [
  {
    id: "mcl1",
    kind: "updated",
    sheet: "Skill MD",
    detail: "Clarified the reviewer guidance and acceptance checklist.",
    author: "Vanessa P.",
    initials: "VP",
    time: "2h ago",
  },
  {
    id: "mcl2",
    kind: "updated",
    sheet: "Artifacts",
    detail: "Trimmed duplicate artifacts and reordered by delivery sequence.",
    author: "Vanessa P.",
    initials: "VP",
    time: "2h ago",
  },
  {
    id: "mcl3",
    kind: "added",
    sheet: "Prerequisites",
    detail: "Added upstream activity prerequisites for this model.",
    author: "Tom Sawyer",
    initials: "TS",
    time: "Yesterday",
  },
  {
    id: "mcl4",
    kind: "added",
    sheet: "Model",
    detail: "Created the activity model from the default template.",
    author: "TBN Studio",
    initials: "TS",
    time: "3d ago",
  },
];

type ExampleFile = {
  id: string;
  name: string;
  size: number;
  type: string;
  addedAt: number;
};

type EditableModel = TbnosActivityModel & {
  description: string;
  prerequisitesText: string;
  artifactsText: string;
  goalsText: string;
  exampleFiles: ExampleFile[];
  llmModelId: string;
};

// Only providers (and their models) that admins have left enabled are selectable.
const ENABLED_LLM_PROVIDERS = LLM_PROVIDERS.filter((provider) => provider.enabled);

function formatFileSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function modelKey(model: Pick<TbnosActivityModel, "phaseSlug" | "activitySlug">) {
  return `${model.phaseSlug}:${model.activitySlug}`;
}

const MODEL_GOALS: Record<string, string[]> = {
  "context-sheets": [
    "Uncover past conversations and information",
    "Create conversations that need to happen",
    "Make conversations more understandable",
    "Increase team engagement and ownership",
    "Create interpersonal connections",
    "Create a shared understanding",
  ],
};

function createDraftModel(model: TbnosActivityModel): EditableModel {
  const activity = UXUI_PHASES.find((phase) => phase.slug === model.phaseSlug)?.activities.find(
    (item) => item.slug === model.activitySlug
  );

  return {
    ...model,
    description: activity?.description ?? "",
    prerequisitesText: model.prerequisites.join(", "),
    artifactsText: model.artifacts.join(", "),
    goalsText: (MODEL_GOALS[model.activitySlug] ?? []).join("\n"),
    exampleFiles: [],
    llmModelId: DEFAULT_LLM_MODEL_ID,
  };
}

function splitList(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

type ExampleArtifact = {
  title: string;
  summary: string;
  detail: string;
};

// Trims the output-sample preview per version so the content changes as the
// user switches versions; the latest version shows the full output.
function scopeOutputToVersion(
  output: ExampleArtifact[],
  version: string,
  allVersions: string[]
): ExampleArtifact[] {
  if (output.length === 0) return output;
  const ordered = [...allVersions].sort((a, b) => {
    const na = Number(a.replace(/^v/i, ""));
    const nb = Number(b.replace(/^v/i, ""));
    return (Number.isNaN(na) ? 0 : na) - (Number.isNaN(nb) ? 0 : nb);
  });
  const position = Math.max(0, ordered.indexOf(version));
  const isLatest = position === ordered.length - 1;
  if (isLatest) return output;
  const ratio = (position + 1) / ordered.length;
  const visibleCount = Math.max(1, Math.round(output.length * ratio));
  return output.slice(0, visibleCount);
}

function buildExampleOutput(model: EditableModel, phaseTitle: string): ExampleArtifact[] {
  const artifacts = splitList(model.artifactsText);
  const label = model.label.toLowerCase();

  const detailFor = (artifact: string) => {
    const normalized = artifact.toLowerCase();

    if (normalized.includes("summary")) {
      return `A tight narrative of what ${label} surfaced for the ${phaseTitle} phase, written so a stakeholder can grasp the outcome in under a minute.`;
    }
    if (normalized.includes("evidence")) {
      return `Quotes, analytics and source references that back each claim, each tagged as fact, inference or assumption.`;
    }
    if (normalized.includes("decision")) {
      return `The choices made during ${label}, who made them, the rationale, and what was explicitly ruled out.`;
    }
    if (normalized.includes("next") || normalized.includes("action")) {
      return `Prioritised follow-ups with an owner and the prerequisite each one unblocks downstream.`;
    }
    if (normalized.includes("assumption")) {
      return `Open assumptions that still need validation before this model's output can be approved.`;
    }

    return `A ready-for-review ${normalized} produced by the ${model.label} model during the ${phaseTitle} phase.`;
  };

  return artifacts.map((artifact, index) => ({
    title: artifact,
    summary: `Artifact ${index + 1}`,
    detail: detailFor(artifact),
  }));
}

function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-end justify-between gap-3">
        <Label htmlFor={id} className="text-[12px] uppercase tracking-[0.12em] text-muted-foreground">
          {label}
        </Label>
        {hint ? <span className="text-[11.5px] text-muted-foreground">{hint}</span> : null}
      </div>
      {children}
    </div>
  );
}

function UndoDeleteToast({
  modelLabel,
  onUndo,
}: {
  modelLabel: string;
  onUndo: () => void;
}) {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const startedAt = Date.now();
    const interval = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      setProgress(Math.max(0, 100 - (elapsed / 10000) * 100));
    }, 100);

    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="w-[320px] overflow-hidden rounded-xl border bg-popover text-popover-foreground shadow-lg">
      <div className="flex items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <div className="text-[13px] font-medium">Model deleted</div>
          <div className="mt-0.5 truncate text-[12px] text-muted-foreground">{modelLabel}</div>
        </div>
        <Button variant="outline" size="sm" onClick={onUndo}>
          Undo
        </Button>
      </div>
      <div className="h-1 bg-muted">
        <div
          className="h-full bg-primary transition-[width] duration-100 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}

export default function ModelsPage() {
  const initialDrafts = useMemo(
    () =>
      Object.fromEntries(
        TBNOS_ACTIVITY_MODELS.map((model) => [modelKey(model), createDraftModel(model)])
      ) as Record<string, EditableModel>,
    []
  );
  const initialModelKeys = useMemo(() => TBNOS_ACTIVITY_MODELS.map(modelKey), []);

  const [drafts, setDrafts] = useState(initialDrafts);
  const [modelKeys, setModelKeys] = useState(initialModelKeys);
  const [selectedKey, setSelectedKey] = useState(modelKey(TBNOS_ACTIVITY_MODELS[0]));
  const [query, setQuery] = useState("");
  const [lastSavedKey, setLastSavedKey] = useState<string | null>(null);
  const [isEditingIdentity, setIsEditingIdentity] = useState(false);
  const [openPhases, setOpenPhases] = useState(
    () => Object.fromEntries(UXUI_PHASES.map((phase) => [phase.slug, true])) as Record<string, boolean>
  );
  const [modelVersions, setModelVersions] = useState<HistoryVersionEntry[]>(MODEL_VERSIONS);
  const [selectedModelVersion, setSelectedModelVersion] = useState(
    MODEL_VERSIONS.find((v) => v.current)?.version ?? MODEL_VERSIONS[0]?.version ?? "v1"
  );
  const exampleFileInputRef = useRef<HTMLInputElement>(null);

  const selectModelVersion = (next: string) => {
    setSelectedModelVersion(next);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const activeModelVersion =
    modelVersions.find((v) => v.version === selectedModelVersion) ?? modelVersions[0];
  const modelStatus = activeModelVersion?.status ?? MODEL_STATUS_OPTIONS[0];
  const setModelStatus = (status: string) =>
    setModelVersions((current) =>
      current.map((v) => (v.version === selectedModelVersion ? { ...v, status } : v))
    );

  const selectedModel = drafts[selectedKey];
  // If the chosen LLM lives in a provider an admin has since disabled, keep it
  // visible/selectable so the value never silently disappears.
  const selectedLlmEnabled = ENABLED_LLM_PROVIDERS.some((provider) =>
    provider.models.some((model) => model.id === selectedModel.llmModelId)
  );
  const selectedLlmLabel = getLlmModelLabel(selectedModel.llmModelId);
  const selectedPhase = UXUI_PHASES.find((phase) => phase.slug === selectedModel.phaseSlug);
  const selectedPrerequisites = splitList(selectedModel.prerequisitesText);
  const fullExampleOutput = buildExampleOutput(selectedModel, selectedPhase?.title ?? "current");
  const exampleOutput = scopeOutputToVersion(
    fullExampleOutput,
    selectedModelVersion,
    modelVersions.map((v) => v.version)
  );
  const prerequisiteOptions = modelKeys.flatMap((key) =>
    key === selectedKey || !drafts[key] ? [] : [{ key, model: drafts[key] }]
  );
  const visibleModelKeys = modelKeys.filter((key) => {
    const draft = drafts[key];
    const phase = UXUI_PHASES.find((item) => item.slug === draft.phaseSlug);
    const searchable = `${draft.label} ${draft.activitySlug} ${phase?.phase ?? ""} ${phase?.title ?? ""}`;

    return searchable.toLowerCase().includes(query.toLowerCase());
  });

  function updateSelectedModel<Key extends keyof EditableModel>(field: Key, value: EditableModel[Key]) {
    setDrafts((current) => ({
      ...current,
      [selectedKey]: {
        ...current[selectedKey],
        [field]: value,
      },
    }));
    setLastSavedKey(null);
  }

  function addExampleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) {
      return;
    }

    const newFiles: ExampleFile[] = Array.from(fileList).map((file, index) => ({
      id: `${Date.now()}-${index}-${file.name}`,
      name: file.name,
      size: file.size,
      type: file.type || "file",
      addedAt: Date.now(),
    }));

    setDrafts((current) => ({
      ...current,
      [selectedKey]: {
        ...current[selectedKey],
        exampleFiles: [...current[selectedKey].exampleFiles, ...newFiles],
      },
    }));
    setLastSavedKey(null);
    toast.success(
      newFiles.length === 1
        ? `Added ${newFiles[0].name}`
        : `Added ${newFiles.length} example files`
    );
  }

  function handleExampleFileInput(event: ChangeEvent<HTMLInputElement>) {
    addExampleFiles(event.target.files);
    event.target.value = "";
  }

  function removeExampleFile(fileId: string) {
    setDrafts((current) => ({
      ...current,
      [selectedKey]: {
        ...current[selectedKey],
        exampleFiles: current[selectedKey].exampleFiles.filter((file) => file.id !== fileId),
      },
    }));
    setLastSavedKey(null);
  }

  function togglePhase(phaseSlug: string) {
    setOpenPhases((current) => ({
      ...current,
      [phaseSlug]: !current[phaseSlug],
    }));
  }

  function togglePrerequisite(activitySlug: string, checked: boolean) {
    const nextPrerequisites = checked
      ? [...selectedPrerequisites, activitySlug]
      : selectedPrerequisites.filter((prerequisite) => prerequisite !== activitySlug);

    updateSelectedModel("prerequisitesText", Array.from(new Set(nextPrerequisites)).join(", "));
  }

  function duplicateSelectedModel() {
    const usedSlugs = new Set(Object.values(drafts).map((model) => model.activitySlug));
    let copyIndex = 1;
    let activitySlug = `${selectedModel.activitySlug}-copy`;

    while (usedSlugs.has(activitySlug)) {
      copyIndex += 1;
      activitySlug = `${selectedModel.activitySlug}-copy-${copyIndex}`;
    }

    const duplicatedModel: EditableModel = {
      ...selectedModel,
      activitySlug,
      label: `${selectedModel.label} copy`,
    };
    const duplicatedKey = modelKey(duplicatedModel);

    setDrafts((current) => ({
      ...current,
      [duplicatedKey]: duplicatedModel,
    }));
    setModelKeys((current) => {
      const next = [...current];
      const selectedIndex = next.indexOf(selectedKey);
      next.splice(selectedIndex + 1, 0, duplicatedKey);
      return next;
    });
    setSelectedKey(duplicatedKey);
    setOpenPhases((current) => ({
      ...current,
      [duplicatedModel.phaseSlug]: true,
    }));
    setLastSavedKey(null);
    setIsEditingIdentity(true);
  }

  function createNewModel() {
    const usedSlugs = new Set(Object.values(drafts).map((model) => model.activitySlug));
    let modelIndex = modelKeys.length + 1;
    let activitySlug = `new-model-${modelIndex}`;

    while (usedSlugs.has(activitySlug)) {
      modelIndex += 1;
      activitySlug = `new-model-${modelIndex}`;
    }

    const newModel: EditableModel = {
      phaseSlug: UXUI_PHASES[0]?.slug ?? "discovery-and-research",
      activitySlug,
      label: "New model",
      description: "Describe what this model should produce and when it should be used.",
      prerequisites: [],
      artifacts: [],
      prerequisitesText: "",
      artifactsText: "",
      goalsText: "",
      exampleFiles: [],
      llmModelId: DEFAULT_LLM_MODEL_ID,
      skillMd: `# New model Skill

## Purpose
Describe the skill this model should provide.

## Inputs
- Project context
- Relevant approved model outputs

## Output
- Draft artifact summary
- Decisions and open questions`,
      agentMd: `# New model Agent

## Mission
Generate the artifacts required for this model.

## Operating rules
- Respect prerequisite model outputs.
- Mark uncertain findings as assumptions.
- Return artifacts in a format ready for review.`,
    };
    const newKey = modelKey(newModel);

    setDrafts((current) => ({
      ...current,
      [newKey]: newModel,
    }));
    setModelKeys((current) => [newKey, ...current]);
    setSelectedKey(newKey);
    setOpenPhases((current) => ({
      ...current,
      [newModel.phaseSlug]: true,
    }));
    setLastSavedKey(null);
    setIsEditingIdentity(true);
  }

  function deleteSelectedModel() {
    if (modelKeys.length <= 1) {
      return;
    }

    const deletedModel = selectedModel;
    const deletedKey = selectedKey;
    const deletedActivitySlug = selectedModel.activitySlug;
    const selectedIndex = modelKeys.indexOf(selectedKey);
    const nextModelKeys = modelKeys.filter((key) => key !== selectedKey);
    const nextSelectedKey = nextModelKeys[Math.min(selectedIndex, nextModelKeys.length - 1)];
    const previousPrerequisites = Object.fromEntries(
      Object.entries(drafts).map(([key, model]) => [key, model.prerequisitesText])
    );

    setDrafts((current) => {
      const next = { ...current };
      delete next[deletedKey];

      for (const key of Object.keys(next)) {
        next[key] = {
          ...next[key],
          prerequisitesText: splitList(next[key].prerequisitesText)
            .filter((prerequisite) => prerequisite !== deletedActivitySlug)
            .join(", "),
        };
      }

      return next;
    });
    setModelKeys(nextModelKeys);
    setSelectedKey(nextSelectedKey);
    setLastSavedKey(null);
    setIsEditingIdentity(false);

    const toastId = toast.custom(
      (id) => (
        <UndoDeleteToast
          modelLabel={deletedModel.label}
          onUndo={() => {
            setDrafts((current) => {
              const restored = {
                ...current,
                [deletedKey]: deletedModel,
              };

              for (const [key, prerequisitesText] of Object.entries(previousPrerequisites)) {
                if (restored[key]) {
                  restored[key] = {
                    ...restored[key],
                    prerequisitesText,
                  };
                }
              }

              return restored;
            });
            setModelKeys((current) => {
              if (current.includes(deletedKey)) {
                return current;
              }

              const restored = [...current];
              restored.splice(selectedIndex, 0, deletedKey);
              return restored;
            });
            setSelectedKey(deletedKey);
            setOpenPhases((current) => ({
              ...current,
              [deletedModel.phaseSlug]: true,
            }));
            setLastSavedKey(null);
            toast.dismiss(id);
          }}
        />
      ),
      {
        duration: 10000,
      }
    );

    return toastId;
  }

  return (
    <AppShell context="app" crumbs={[{ label: "Models" }]}>
      <PageHeader
        eyebrow="TBN Studio repository"
        title="Models"
        description="Edit the shared activity models projects inherit by default. Choose a model on the left, then tune its artifacts, prerequisites, Skill MD and Agent MD on the right."
        actions={
          <Button onClick={createNewModel}>
            <Plus />
            New model
          </Button>
        }
      />

      <div className="grid items-start gap-5 lg:grid-cols-[304px_minmax(0,1fr)]">
        <Card className="overflow-hidden p-0 lg:sticky lg:top-5 lg:flex lg:max-h-[calc(100vh-2.5rem)] lg:flex-col">
          <div className="border-b p-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div>
                <div className="eyebrow mb-1">Model library</div>
                <div className="font-serif text-[20px] leading-tight">
                  {modelKeys.length} shared models
                </div>
              </div>
            </div>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search models"
                className="pl-8"
              />
            </div>
          </div>

          <nav className="max-h-[680px] overflow-y-auto p-2 lg:max-h-none lg:flex-1 lg:min-h-0">
            {UXUI_PHASES.map((phase) => {
              const phaseModels = modelKeys.filter(
                (key) => drafts[key]?.phaseSlug === phase.slug && visibleModelKeys.includes(key)
              );
              const phaseOpen = openPhases[phase.slug];

              if (phaseModels.length === 0) {
                return null;
              }

              return (
                <div key={phase.slug} className="mb-3 last:mb-0">
                  <button
                    type="button"
                    onClick={() => togglePhase(phase.slug)}
                    className="mb-1 flex w-full items-start gap-2 rounded-lg bg-muted/25 px-2 py-2 text-left transition-colors hover:bg-muted/35"
                    aria-expanded={phaseOpen}
                  >
                    <ChevronRight
                      className={cn(
                        "mt-0.5 size-3.5 shrink-0 text-muted-foreground transition-transform",
                        phaseOpen ? "rotate-90" : ""
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                        {phase.phase}
                      </span>
                      <span className="mt-0.5 flex items-center justify-between gap-3">
                        <span className="truncate font-serif text-[15px] leading-tight text-foreground">
                          {phase.title}
                        </span>
                        <Badge variant="secondary" className="shrink-0 px-1.5 py-0 text-[10.5px]">
                          {phaseModels.length}
                        </Badge>
                      </span>
                    </span>
                  </button>

                  {phaseOpen ? (
                    <div className="space-y-1">
                      {phaseModels.map((key) => {
                        const draft = drafts[key];
                        const active = selectedKey === key;

                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => {
                              setSelectedKey(key);
                              setLastSavedKey(null);
                              setIsEditingIdentity(false);
                            }}
                            className={cn(
                              "flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors",
                              active
                                ? "bg-background text-foreground shadow-[0_0_0_1px_var(--color-border)]"
                                : "text-muted-foreground hover:bg-background/60 hover:text-foreground"
                            )}
                          >
                            <CircleDot
                              className={cn(
                                "mt-0.5 size-3.5 shrink-0",
                                active ? "text-primary" : "text-muted-foreground/55"
                              )}
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[13px] font-medium">{draft.label}</span>
                              <span className="mt-0.5 block text-[11.5px] text-muted-foreground">
                                {splitList(draft.artifactsText).length} artifacts
                              </span>
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </nav>
        </Card>

        <Card className="overflow-hidden p-0">
          <div className="border-b bg-muted/25 p-5">
            <div className="grid gap-4">
              <div className="grid gap-3">
                <div className="flex flex-wrap items-stretch justify-between gap-4">
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="eyebrow mb-1">{selectedPhase?.phase ?? "Activity model"}</div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-serif text-[24px] leading-tight">{selectedModel.label}</h2>
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        onClick={() => setIsEditingIdentity((value) => !value)}
                      >
                        <Pencil />
                        Edit
                      </Button>
                    </div>
                    <p className="mt-1.5 w-full text-[13px] leading-relaxed text-muted-foreground">
                      {selectedModel.description || selectedPhase?.summary}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          nativeButton={false}
                          render={<Badge variant="outline" className="cursor-pointer" />}
                        >
                          <FileText className="mr-0.5 size-3 opacity-70" />
                          {selectedModelVersion}
                          <ChevronDown className="ml-0.5 size-3 opacity-70" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                          <DropdownMenuRadioGroup
                            value={selectedModelVersion}
                            onValueChange={selectModelVersion}
                          >
                            {modelVersions.map((v) => (
                              <DropdownMenuRadioItem key={v.version} value={v.version}>
                                {v.version}
                              </DropdownMenuRadioItem>
                            ))}
                          </DropdownMenuRadioGroup>
                        </DropdownMenuContent>
                      </DropdownMenu>

                      <DropdownMenu>
                        <DropdownMenuTrigger
                          nativeButton={false}
                          render={<Badge variant="secondary" className="cursor-pointer" />}
                        >
                          {modelStatus}
                          <ChevronDown className="ml-0.5 size-3 opacity-70" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                          <DropdownMenuRadioGroup
                            value={modelStatus}
                            onValueChange={setModelStatus}
                          >
                            {MODEL_STATUS_OPTIONS.map((status) => (
                              <DropdownMenuRadioItem key={status} value={status}>
                                {status}
                              </DropdownMenuRadioItem>
                            ))}
                          </DropdownMenuRadioGroup>
                        </DropdownMenuContent>
                      </DropdownMenu>

                      <Select
                        value={selectedModel.llmModelId}
                        onValueChange={(value) => {
                          if (value) updateSelectedModel("llmModelId", value);
                        }}
                      >
                        <SelectTrigger
                          size="sm"
                          aria-label="AI model"
                          className="h-[22px] w-auto gap-1 rounded-md border-dashed py-0 text-[11.5px]"
                        >
                          <Sparkles className="size-3 opacity-70" />
                          <SelectValue placeholder="Choose AI model" />
                        </SelectTrigger>
                        <SelectContent>
                          {!selectedLlmEnabled && selectedLlmLabel ? (
                            <SelectGroup>
                              <SelectLabel>Currently assigned (disabled)</SelectLabel>
                              <SelectItem value={selectedModel.llmModelId}>
                                {selectedLlmLabel}
                              </SelectItem>
                            </SelectGroup>
                          ) : null}
                          {ENABLED_LLM_PROVIDERS.map((provider) => (
                            <SelectGroup key={provider.id}>
                              <SelectLabel>{provider.name}</SelectLabel>
                              {provider.models.map((model) => (
                                <SelectItem key={model.id} value={model.id}>
                                  {model.name}
                                </SelectItem>
                              ))}
                            </SelectGroup>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-end justify-end gap-2 self-stretch">
                    <Button variant="outline" onClick={duplicateSelectedModel}>
                      <Copy />
                      Duplicate
                    </Button>
                    <Button variant="destructive" onClick={deleteSelectedModel} disabled={modelKeys.length <= 1}>
                      <Trash2 />
                      Delete
                    </Button>
                    <Button onClick={() => setLastSavedKey(selectedKey)}>
                      {lastSavedKey === selectedKey ? <Check /> : <Save />}
                      {lastSavedKey === selectedKey ? "Saved" : "Save changes"}
                    </Button>
                  </div>
                </div>
              </div>

              {isEditingIdentity ? (
                <div className="grid gap-4 rounded-xl border bg-background/65 p-4 md:grid-cols-[240px_minmax(0,1fr)_260px]">
                  <Field id="model-phase" label="Phase">
                    <Select
                      value={selectedModel.phaseSlug}
                      onValueChange={(value) => {
                        if (value) updateSelectedModel("phaseSlug", value);
                      }}
                    >
                      <SelectTrigger id="model-phase" className="w-full">
                        <SelectValue placeholder="Choose phase" />
                      </SelectTrigger>
                      <SelectContent>
                        {UXUI_PHASES.map((phase) => (
                          <SelectItem key={phase.slug} value={phase.slug}>
                            {phase.phase} · {phase.title}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </Field>

                  <Field id="model-label" label="Model name">
                    <Input
                      id="model-label"
                      value={selectedModel.label}
                      onChange={(event) => updateSelectedModel("label", event.target.value)}
                    />
                  </Field>

                  <Field id="activity-slug" label="Activity slug">
                    <Input
                      id="activity-slug"
                      value={selectedModel.activitySlug}
                      onChange={(event) => updateSelectedModel("activitySlug", event.target.value)}
                    />
                  </Field>

                  <div className="md:col-span-3">
                    <Field id="model-description" label="Model description">
                      <Textarea
                        id="model-description"
                        value={selectedModel.description}
                        onChange={(event) => updateSelectedModel("description", event.target.value)}
                        className="min-h-[92px] w-full"
                      />
                    </Field>
                  </div>
                </div>
              ) : null}
            </div>
          </div>

          <div className="grid gap-5 p-5">
            <div className="grid gap-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Field id="model-goals" label="Goals" hint="One per line">
                  <Textarea
                    id="model-goals"
                    value={selectedModel.goalsText}
                    onChange={(event) => updateSelectedModel("goalsText", event.target.value)}
                    className="h-[86px] min-h-[86px]"
                  />
                </Field>

                <Field id="model-artifacts" label="Expected artifacts" hint="Comma separated">
                  <Textarea
                    id="model-artifacts"
                    value={selectedModel.artifactsText}
                    onChange={(event) => updateSelectedModel("artifactsText", event.target.value)}
                    className="h-[86px] min-h-[86px]"
                  />
                </Field>
              </div>

              <Field
                id="model-prerequisites"
                label="Prerequisites"
                hint={`${selectedPrerequisites.length} selected`}
              >
                <div id="model-prerequisites" className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                  {UXUI_PHASES.map((phase) => {
                    const phaseOptions = prerequisiteOptions.filter(({ model }) => model.phaseSlug === phase.slug);

                    return (
                      <div key={phase.slug} className="min-h-[220px] overflow-hidden rounded-lg border">
                        <div className="border-b bg-muted/25 p-3">
                          <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                            {phase.phase}
                          </div>
                          <div className="mt-1 flex items-center justify-between gap-2">
                            <div className="truncate font-serif text-[15px] leading-tight">{phase.title}</div>
                            <Badge variant="secondary" className="shrink-0 px-1.5 py-0 text-[10.5px]">
                              {phaseOptions.length}
                            </Badge>
                          </div>
                        </div>

                        <div className="grid max-h-[260px] overflow-auto">
                          {phaseOptions.length === 0 ? (
                            <div className="p-3 text-[12px] text-muted-foreground">
                              No other models in this phase.
                            </div>
                          ) : (
                            phaseOptions.map(({ key, model }) => {
                              const checked = selectedPrerequisites.includes(model.activitySlug);

                              return (
                                <label
                                  key={key}
                                  className="flex cursor-pointer items-start gap-2 border-b p-2.5 transition-colors last:border-b-0 hover:bg-muted/35"
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={(event) => togglePrerequisite(model.activitySlug, event.target.checked)}
                                    className="mt-0.5 size-3.5 accent-foreground"
                                  />
                                  <span className="min-w-0 flex-1">
                                    <span className="block text-[12.5px] font-medium leading-snug">
                                      {model.label}
                                    </span>
                                  </span>
                                </label>
                              );
                            })
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Field>

            </div>

            <Tabs defaultValue="skill-md" className="gap-3">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b">
                <TabsList variant="line" className="justify-start">
                  <TabsTrigger value="skill-md">Skill MD</TabsTrigger>
                  <TabsTrigger value="agent-md">Agent MD</TabsTrigger>
                  <TabsTrigger value="examples">
                    Examples
                    {selectedModel.exampleFiles.length > 0 ? (
                      <Badge variant="secondary" className="ml-1.5 px-1.5 py-0 text-[10px]">
                        {selectedModel.exampleFiles.length}
                      </Badge>
                    ) : null}
                  </TabsTrigger>
                </TabsList>
                <div className="pb-2 text-[11.5px] text-muted-foreground">
                  Skill {selectedModel.skillMd.length} chars · Agent {selectedModel.agentMd.length} chars
                </div>
              </div>

              <TabsContent value="skill-md">
                <Label htmlFor="skill-md" className="sr-only">
                  Skill MD
                </Label>
                <Textarea
                  id="skill-md"
                  value={selectedModel.skillMd}
                  onChange={(event) => updateSelectedModel("skillMd", event.target.value)}
                  className="min-h-[520px] w-full font-mono text-[12px] leading-relaxed"
                />
              </TabsContent>

              <TabsContent value="agent-md">
                <Label htmlFor="agent-md" className="sr-only">
                  Agent MD
                </Label>
                <Textarea
                  id="agent-md"
                  value={selectedModel.agentMd}
                  onChange={(event) => updateSelectedModel("agentMd", event.target.value)}
                  className="min-h-[520px] w-full font-mono text-[12px] leading-relaxed"
                />
              </TabsContent>

              <TabsContent value="examples">
                <input
                  ref={exampleFileInputRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleExampleFileInput}
                />

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => exampleFileInputRef.current?.click()}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      exampleFileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    addExampleFiles(event.dataTransfer.files);
                  }}
                  className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed bg-muted/15 px-6 py-10 text-center transition-colors hover:border-primary/50 hover:bg-muted/25"
                >
                  <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Upload className="size-5" />
                  </span>
                  <span className="text-[13px] font-medium">Upload example output files</span>
                  <span className="max-w-[420px] text-[12px] text-muted-foreground">
                    Drag and drop files here, or click to browse. Add real examples of what{" "}
                    {selectedModel.label} should produce so reviewers know what good output looks like.
                  </span>
                  <Button type="button" variant="outline" size="sm" className="mt-1">
                    <Plus />
                    Add files
                  </Button>
                </div>

                <div className="mt-4">
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <Label className="text-[12px] uppercase tracking-[0.12em] text-muted-foreground">
                      Example files
                    </Label>
                    <span className="text-[11.5px] text-muted-foreground">
                      {selectedModel.exampleFiles.length}{" "}
                      {selectedModel.exampleFiles.length === 1 ? "file" : "files"}
                    </span>
                  </div>

                  {selectedModel.exampleFiles.length === 0 ? (
                    <div className="rounded-xl border border-dashed p-6 text-center text-[12.5px] text-muted-foreground">
                      No example files yet. Uploaded examples will appear here.
                    </div>
                  ) : (
                    <ul className="divide-y overflow-hidden rounded-xl border">
                      {selectedModel.exampleFiles.map((file) => (
                        <li
                          key={file.id}
                          className="flex items-center gap-3 bg-card px-4 py-3 transition-colors hover:bg-muted/20"
                        >
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted/40 text-muted-foreground">
                            <FileText className="size-4" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-medium">{file.name}</span>
                            <span className="block text-[11.5px] text-muted-foreground">
                              {formatFileSize(file.size)}
                              {file.type && file.type !== "file" ? ` · ${file.type}` : ""}
                            </span>
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            onClick={() => removeExampleFile(file.id)}
                            aria-label={`Remove ${file.name}`}
                          >
                            <Trash2 />
                          </Button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </TabsContent>
            </Tabs>

            <div className="space-y-2">
              <div className="flex items-end justify-between gap-3">
                <Label className="text-[12px] uppercase tracking-[0.12em] text-muted-foreground">
                  Output sample
                </Label>
                <span className="text-[11.5px] text-muted-foreground">
                  {exampleOutput.length} {exampleOutput.length === 1 ? "artifact" : "artifacts"} preview
                </span>
              </div>
              <div className="overflow-hidden rounded-xl border bg-muted/15">
                <div className="flex items-center gap-2 border-b bg-muted/30 px-4 py-2.5">
                  <CircleDot className="size-3.5 text-primary" />
                  <span className="text-[12.5px] font-medium">
                    {selectedModel.label} — sample run
                  </span>
                  <Badge variant="secondary" className="ml-auto px-1.5 py-0 text-[10.5px]">
                    {selectedPhase?.phase ?? "Activity"}
                  </Badge>
                </div>

                {exampleOutput.length === 0 ? (
                  <div className="p-4 text-[12.5px] text-muted-foreground">
                    Add at least one expected artifact above to preview an output sample.
                  </div>
                ) : (
                  <ol className="divide-y">
                    {exampleOutput.map((artifact, index) => (
                      <li key={`${artifact.title}-${index}`} className="grid gap-1 p-4">
                        <div className="flex items-center gap-2">
                          <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">
                            {index + 1}
                          </span>
                          <span className="text-[13px] font-medium leading-tight">{artifact.title}</span>
                          <span className="ml-auto text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                            {artifact.summary}
                          </span>
                        </div>
                        <p className="pl-7 text-[12.5px] leading-relaxed text-muted-foreground">
                          {artifact.detail}
                        </p>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </div>

            <HistoryCard
              itemName={selectedModel.label}
              versions={modelVersions}
              setVersions={setModelVersions}
              selectedVersion={selectedModelVersion}
              onSelectVersion={selectModelVersion}
              changeLog={MODEL_CHANGE_LOG}
            />
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
