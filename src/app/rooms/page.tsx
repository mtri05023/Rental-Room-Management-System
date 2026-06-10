import type { Metadata } from "next";
import { RoomsPageContent } from "@/components/public/RoomsPageContent";

export const metadata: Metadata = {
  title: "Danh sách phòng trọ",
  description: "Tìm phòng trọ theo khu vực, trạng thái, giá thuê và sức chứa."
};

export default function RoomsPage() {
  return <RoomsPageContent />;
}
