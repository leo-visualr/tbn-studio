import type { Metadata } from "next";

import { getProject } from "@/lib/data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const project = getProject(id);
  return { title: `${project.acronym} Surfaces` };
}

export default function SurfacesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
