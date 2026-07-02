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
  const name = surfaceGroup ? surfaceGroup.name : "Surface";
  return { title: `${project.acronym} ${name} preview` };
}

export default function SurfacePreviewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
