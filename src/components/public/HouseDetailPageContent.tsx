"use client";

import { useEffect, useState } from "react";
import { RoomCard } from "@/components/public/RoomCard";
import type { ApiResponse, BoardingHouseSummary } from "@/types/public";

export function HouseDetailPageContent({ houseId }: { houseId: string }) {
  const [house, setHouse] = useState<BoardingHouseSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function loadHouse() {
      try {
        const response = await fetch(`/api/houses/${houseId}`);
        const result = (await response.json()) as ApiResponse<BoardingHouseSummary>;

        if (!result.success || !result.data) {
          throw new Error(result.message || "Không tải được chi tiết nhà trọ.");
        }

        if (!ignore) {
          setHouse(result.data);
        }
      } catch (fetchError) {
        if (!ignore) {
          setError(fetchError instanceof Error ? fetchError.message : "Không tải được chi tiết nhà trọ.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadHouse();

    return () => {
      ignore = true;
    };
  }, [houseId]);

  if (loading) {
    return <main className="mx-auto max-w-6xl px-4 py-10 text-sm text-slate-600">Đang tải dữ liệu...</main>;
  }

  if (error || !house) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10">
        <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error || "Không tìm thấy nhà trọ."}
        </p>
      </main>
    );
  }

  return (
    <main>
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
        <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-slate-100">
          <img
            src={house.thumbnail || "/images/placeholder-house.svg"}
            alt={house.name}
            className="h-full w-full object-cover"
          />
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-sky-700">{house.area}</p>
          <h1 className="mt-2 text-3xl font-bold text-slate-950">{house.name}</h1>
          <p className="mt-3 text-slate-700">{house.address}</p>
          <p className="mt-5 leading-7 text-slate-600">
            {house.description || "Thông tin mô tả nhà trọ đang được cập nhật."}
          </p>
          <div className="mt-5 inline-flex rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
            {house._count?.rooms ?? house.rooms?.length ?? 0} phòng
          </div>
        </div>
      </section>

      <section className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <h2 className="text-2xl font-bold text-slate-950">Phòng thuộc nhà trọ này</h2>
          {!house.rooms?.length ? (
            <p className="mt-6 rounded-md bg-white px-3 py-2 text-sm text-slate-600">Chưa có phòng.</p>
          ) : (
            <div className="mt-6 grid gap-5 md:grid-cols-3">
              {house.rooms.map((room) => (
                <RoomCard
                  key={room.id}
                  room={{
                    ...room,
                    boardingHouse: house
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
