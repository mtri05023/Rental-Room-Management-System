import type { Metadata } from "next";
import { HousesPageContent } from "@/components/public/HousesPageContent";

export const metadata: Metadata = {
  title: "Danh sách nhà trọ",
  description: "Xem danh sách nhà trọ, khu vực, địa chỉ và số lượng phòng."
};

export default function HousesPage() {
  return <HousesPageContent />;
}
