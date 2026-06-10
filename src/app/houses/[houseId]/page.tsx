import { HouseDetailPageContent } from "@/components/public/HouseDetailPageContent";

type PageProps = {
  params: Promise<{ houseId: string }>;
};

export default async function HouseDetailPage({ params }: PageProps) {
  const { houseId } = await params;

  return <HouseDetailPageContent houseId={houseId} />;
}
