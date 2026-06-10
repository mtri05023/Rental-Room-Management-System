import { RoomImageManager } from "@/components/admin/RoomImageManager";

type PageProps = {
  params: Promise<{ roomId: string }>;
};

export default async function RoomImagesPage({ params }: PageProps) {
  const { roomId } = await params;
  return <RoomImageManager roomId={roomId} />;
}
