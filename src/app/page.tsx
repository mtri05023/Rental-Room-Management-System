import type { Metadata } from "next";
import { HomePageContent } from "@/components/public/HomePageContent";

export const metadata: Metadata = {
  title: "Nhà trọ minh bạch | Tìm phòng trọ nhanh",
  description: "Xem nhà trọ, phòng trọ còn trống và gửi yêu cầu xem phòng trực tuyến."
};

export default function HomePage() {
  return <HomePageContent />;
}
