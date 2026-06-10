"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BookingRequestForm } from "@/components/public/BookingRequestForm";
import { RoomGallery } from "@/components/public/RoomGallery";
import { formatCurrency, formatMoney, getRoomStatusClassName, getRoomStatusLabel } from "@/lib/utils";
import type { ApiResponse, RoomSummary } from "@/types/public";

export function RoomDetailPageContent({ roomId }: { roomId: string }) {
  const [room, setRoom] = useState<RoomSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showBookingForm, setShowBookingForm] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function loadRoom() {
      try {
        const response = await fetch(`/api/rooms/${roomId}`);
        const result = (await response.json()) as ApiResponse<RoomSummary>;

        if (!result.success || !result.data) {
          throw new Error(result.message || "Không tải được chi tiết phòng.");
        }

        if (!ignore) {
          setRoom(result.data);
        }
      } catch (fetchError) {
        if (!ignore) {
          setError(fetchError instanceof Error ? fetchError.message : "Không tải được chi tiết phòng.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadRoom();

    return () => {
      ignore = true;
    };
  }, [roomId]);

  if (loading) {
    return <main className="mx-auto max-w-6xl px-4 py-10 text-sm text-slate-600">Đang tải dữ liệu...</main>;
  }

  if (error || !room) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10">
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error || "Không tìm thấy phòng."}
        </p>
      </main>
    );
  }

  const canBook = room.status === "AVAILABLE";

  function openBookingForm() {
    setShowBookingForm(true);
  }

  return (
    <main>
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[1.05fr_0.95fr]">
        <RoomGallery images={room.images} roomName={room.name} />
        <div className="space-y-5">
          <div>
            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${getRoomStatusClassName(room.status)}`}
            >
              {getRoomStatusLabel(room.status)}
            </span>
            <h1 className="mt-3 text-3xl font-bold text-slate-950">{room.name}</h1>
            <p className="mt-2 text-slate-600">
              {room.boardingHouse?.name} - {room.boardingHouse?.area}
            </p>
          </div>

          <div className="rounded-lg border border-cyan-100 bg-cyan-50 p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-cyan-700">Giá thuê</p>
            <p className="mt-1 text-3xl font-bold text-slate-950">{formatCurrency(room.price)}</p>
            <p className="mt-2 text-sm font-semibold text-cyan-800">
              Tiền cọc: {formatMoney(room.deposit ?? room.price)}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <InfoBox label="Diện tích" value={`${room.area} m²`} />
            <InfoBox label="Sức chứa" value={`${room.capacity} người`} />
            <InfoBox label="Trạng thái" value={getRoomStatusLabel(room.status)} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-950">Mô tả</h2>
            <p className="mt-2 leading-7 text-slate-600">
              {room.description || "Thông tin mô tả phòng đang được cập nhật."}
            </p>
          </div>

          <div>
            <h2 className="font-semibold text-slate-950">Tiện ích</h2>
            {room.amenities?.length ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {room.amenities.map((item) => (
                  <span
                    key={item.amenity.id}
                    className="rounded-full bg-slate-100 px-3 py-1.5 text-sm text-slate-700"
                  >
                    {item.amenity.name}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-slate-600">Chưa cập nhật tiện ích.</p>
            )}
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <h2 className="font-semibold text-slate-950">Thông tin nhà trọ</h2>
            <p className="mt-2 text-sm text-slate-700">{room.boardingHouse?.name}</p>
            <p className="mt-1 text-sm text-slate-600">{room.boardingHouse?.address}</p>
          </div>

          {canBook ? (
            <button
              type="button"
              onClick={openBookingForm}
              className="inline-flex w-full items-center justify-center rounded-md bg-slate-950 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Đặt lịch xem phòng
            </button>
          ) : (
            <div className="rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
              Phòng hiện không nhận yêu cầu xem mới do trạng thái {getRoomStatusLabel(room.status).toLowerCase()}.
            </div>
          )}
          <Link href="/rooms" className="inline-flex text-sm font-semibold text-slate-950 hover:underline">
            Quay lại danh sách phòng
          </Link>
        </div>
      </section>

      {showBookingForm && canBook ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 py-6">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-950">Đặt lịch xem phòng</h2>
                <p className="mt-1 text-sm text-slate-600">{room.name}</p>
              </div>
              <button
                type="button"
                className="rounded-md border border-slate-200 px-3 py-1 text-sm font-medium text-slate-700 hover:bg-slate-50"
                onClick={() => setShowBookingForm(false)}
              >
                Đóng
              </button>
            </div>
            <div className="p-5">
              <BookingRequestForm roomId={room.id} />
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}

function InfoBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 font-semibold text-slate-950">{value}</p>
    </div>
  );
}
