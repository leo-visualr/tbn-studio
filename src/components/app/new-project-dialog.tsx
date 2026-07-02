"use client";

import Link from "next/link";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

export function NewProjectDialog() {
  return (
    <Button nativeButton={false} render={<Link href="/projects/new" />}>
      <Plus />
      New project
    </Button>
  );
}
