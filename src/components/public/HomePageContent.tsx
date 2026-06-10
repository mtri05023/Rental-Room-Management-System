"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HouseCard } from "@/components/public/HouseCard";
import { RoomCard } from "@/components/public/RoomCard";
import type { ApiResponse, BoardingHouseSummary, RoomSummary } from "@/types/public";

const benefits = [
  "Nhiều vị trí nhà trọ",
  "Có ảnh phòng rõ ràng",
  "Gửi yêu cầu xem phòng nhanh",
  "Quản lý thông tin minh bạch"
];

export function HomePageContent() {
  const [houses, setHouses] = useState<BoardingHouseSummary[]>([]);
  const [rooms, setRooms] = useState<RoomSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function loadHomeData() {
      try {
        const [housesResponse, roomsResponse] = await Promise.all([
          fetch("/api/houses"),
          fetch("/api/rooms?status=AVAILABLE")
        ]);
        const housesResult = (await housesResponse.json()) as ApiResponse<BoardingHouseSummary[]>;
        const roomsResult = (await roomsResponse.json()) as ApiResponse<RoomSummary[]>;

        if (!housesResult.success || !roomsResult.success) {
          throw new Error(housesResult.message || roomsResult.message || "Không tải được dữ liệu.");
        }

        if (!ignore) {
          setHouses((housesResult.data ?? []).slice(0, 3));
          setRooms((roomsResult.data ?? []).slice(0, 6));
        }
      } catch (fetchError) {
        if (!ignore) {
          setError(fetchError instanceof Error ? fetchError.message : "Không tải được dữ liệu.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadHomeData();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <main>
      <section className="bg-slate-950 text-white">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 py-8 md:grid-cols-[1.1fr_0.9fr] md:items-center md:py-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-sky-300">
              Tìm phòng trọ nhanh và minh bạch
            </p>
            <h1 className="mt-2 text-2xl font-bold leading-tight md:text-3xl">
              Xem nhà trọ, chọn phòng phù hợp và gửi lịch xem chỉ trong vài phút.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
              Danh sách phòng được quản lý tập trung, có ảnh, giá thuê, tiện ích và trạng thái rõ ràng.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/rooms"
                className="rounded-md bg-white px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-slate-100"
              >
                Xem danh sách phòng
              </Link>
              <Link
                href="/houses"
                className="rounded-md border border-white/30 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10"
              >
                Xem nhà trọ
              </Link>
            </div>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-3">
            <div className="grid grid-cols-2 gap-2 text-xs">
              {benefits.map((benefit) => (
                <div key={benefit} className="rounded-md bg-white/10 p-3 text-slate-100">
                  {benefit}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-950">Nhà trọ nổi bật</h2>
            <p className="mt-2 text-sm text-slate-600">Một số khu nhà trọ đang được quản lý.</p>
          </div>
          <Link href="/houses" className="text-sm font-semibold text-slate-950 hover:underline">
            Xem tất cả
          </Link>
        </div>
        <DataState loading={loading} error={error} empty={!houses.length} emptyText="Chưa có nhà trọ." />
        {!loading && !error && houses.length ? (
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {houses.map((house) => (
              <HouseCard key={house.id} house={house} />
            ))}
          </div>
        ) : null}
      </section>

      <section className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-950">Phòng còn trống</h2>
              <p className="mt-2 text-sm text-slate-600">Các phòng có thể gửi yêu cầu xem ngay.</p>
            </div>
            <Link href="/rooms" className="text-sm font-semibold text-slate-950 hover:underline">
              Xem tất cả
            </Link>
          </div>
          <DataState loading={loading} error={error} empty={!rooms.length} emptyText="Chưa có phòng còn trống." />
          {!loading && !error && rooms.length ? (
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {rooms.map((room) => (
                <RoomCard key={room.id} room={room} />
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </main>
  );
}

function DataState({
  loading,
  error,
  empty,
  emptyText
}: {
  loading: boolean;
  error: string | null;
  empty: boolean;
  emptyText: string;
}) {
  if (loading) {
    return <p className="mt-6 text-sm text-slate-600">Đang tải dữ liệu...</p>;
  }

  if (error) {
    return <p className="mt-6 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>;
  }

  if (empty) {
    return <p className="mt-6 rounded-md bg-slate-100 px-3 py-2 text-sm text-slate-600">{emptyText}</p>;
  }

  return null;
}
