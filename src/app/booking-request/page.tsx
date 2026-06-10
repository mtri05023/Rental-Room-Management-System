import type { Metadata } from "next";
import { Suspense } from "react";
import { BookingRequestPageContent } from "@/components/public/BookingRequestPageContent";

export const metadata: Metadata = {
  title: "Gửi yêu cầu xem phòng",
  description: "Gửi thông tin liên hệ và lịch mong muốn để đặt lịch xem phòng trọ."
};

export default function BookingRequestPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-3xl px-4 py-10">Đang tải dữ liệu...</main>}>
      <BookingRequestPageContent />
    </Suspense>
  );
}
