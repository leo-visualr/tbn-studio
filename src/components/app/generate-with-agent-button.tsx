"use client";

import { Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useDemoSession } from "@/lib/demo-session-client";
import { openActivityAgent } from "@/components/app/activity-agent-store";

export function GenerateWithAgentButton() {
  const session = useDemoSession();
  if (!session.canEdit) return null;

  return (
    <Button
      onClick={() => openActivityAgent()}
      className="rounded-[8px] border-[0.5px] border-[#008052]"
    >
      <Sparkles />
      Generate
    </Button>
  );
}
