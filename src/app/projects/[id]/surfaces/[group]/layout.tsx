import type { Metadata } from "next";

import { getProject } from "@/lib/data";
import { getProjectSurfaceGroup } from "@/lib/project-v2";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string; group: string }>;
}): Promise<Metadata> {
  const { id, group } = await params;
  const project = getProject(id);
  const surfaceGroup = getProjectSurfaceGroup(id, group);
  const label = surfaceGroup ? surfaceGroup.name : "Surfaces";
  return { title: `${project.acronym} ${label}` };
}

export default function SurfaceGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
