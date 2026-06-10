import { RoomDetailPageContent } from "@/components/public/RoomDetailPageContent";

type PageProps = {
  params: Promise<{ roomId: string }>;
};

export default async function RoomDetailPage({ params }: PageProps) {
  const { roomId } = await params;

  return <RoomDetailPageContent roomId={roomId} />;
}
