"use client";

import { useSearchParams } from "next/navigation";
import { BookingRequestForm } from "@/components/public/BookingRequestForm";

export function BookingRequestPageContent() {
  const searchParams = useSearchParams();
  const roomId = searchParams.get("roomId") ?? undefined;

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-950">Gửi yêu cầu xem phòng</h1>
        <p className="mt-2 text-slate-600">
          Chọn phòng và để lại thông tin liên hệ để chủ trọ sắp xếp lịch xem phù hợp.
        </p>
      </div>
      <BookingRequestForm roomId={roomId} />
    </main>
  );
}
