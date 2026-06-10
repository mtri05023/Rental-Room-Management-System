"use client";

import { useEffect, useState } from "react";
import { HouseCard } from "@/components/public/HouseCard";
import type { ApiResponse, BoardingHouseSummary } from "@/types/public";

export function HousesPageContent() {
  const [houses, setHouses] = useState<BoardingHouseSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function loadHouses() {
      try {
        const response = await fetch("/api/houses");
        const result = (await response.json()) as ApiResponse<BoardingHouseSummary[]>;

        if (!result.success) {
          throw new Error(result.message || "Không tải được danh sách nhà trọ.");
        }

        if (!ignore) {
          setHouses(result.data ?? []);
        }
      } catch (fetchError) {
        if (!ignore) {
          setError(fetchError instanceof Error ? fetchError.message : "Không tải được danh sách nhà trọ.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadHouses();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold text-slate-950">Danh sách nhà trọ</h1>
        <p className="mt-2 text-slate-600">
          Xem các khu nhà trọ đang quản lý, vị trí, mô tả và số lượng phòng hiện có.
        </p>
      </div>

      {loading ? <p className="mt-8 text-sm text-slate-600">Đang tải dữ liệu...</p> : null}
      {error ? <p className="mt-8 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      {!loading && !error && !houses.length ? (
        <p className="mt-8 rounded-md bg-slate-100 px-3 py-2 text-sm text-slate-600">Chưa có nhà trọ.</p>
      ) : null}
      {!loading && !error && houses.length ? (
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {houses.map((house) => (
            <HouseCard key={house.id} house={house} />
          ))}
        </div>
      ) : null}
    </main>
  );
}
