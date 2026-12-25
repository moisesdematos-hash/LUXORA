import { StudioView } from "@/components/studio/StudioView";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <StudioView projectId={id} />;
}
