import { BoardPageClient } from "./client";

interface BoardPageProps {
  params: Promise<{ id: string }>;
}

export default async function BoardPage({ params }: BoardPageProps) {
  const { id } = await params;
  return <BoardPageClient boardId={id} />;
}
