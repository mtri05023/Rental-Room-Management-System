"use client";

import { useEffect, useMemo, useState } from "react";
import { RoomCard } from "@/components/public/RoomCard";
import { RoomFilter, type RoomFilterState } from "@/components/public/RoomFilter";
import type { ApiResponse, RoomSummary } from "@/types/public";

const initialFilters: RoomFilterState = {
  area: "",
  status: "",
  minPrice: "",
  maxPrice: "",
  capacity: ""
};

export function RoomsPageContent() {
  const [filters, setFilters] = useState<RoomFilterState>(initialFilters);
  const [rooms, setRooms] = useState<RoomSummary[]>([]);
  const [areas, setAreas] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        params.set(key, value);
      }
    });

    return params.toString();
  }, [filters]);

  useEffect(() => {
    let ignore = false;

    async function loadRooms() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(`/api/rooms${queryString ? `?${queryString}` : ""}`);
        const result = (await response.json()) as ApiResponse<RoomSummary[]>;

        if (!result.success) {
          throw new Error(result.message || "Không tải được danh sách phòng.");
        }

        if (!ignore) {
          setRooms(result.data ?? []);
        }
      } catch (fetchError) {
        if (!ignore) {
          setError(fetchError instanceof Error ? fetchError.message : "Không tải được danh sách phòng.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadRooms();

    return () => {
      ignore = true;
    };
  }, [queryString]);

  useEffect(() => {
    async function loadAreas() {
      const response = await fetch("/api/areas");
      const result = (await response.json()) as ApiResponse<string[]>;
      if (result.success && result.data) {
        setAreas(result.data);
      }
    }

    loadAreas().catch(() => setAreas([]));
  }, []);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="max-w-2xl">
        <h1 className="text-3xl font-bold text-slate-950">Danh sách phòng trọ</h1>
        <p className="mt-2 text-slate-600">
          Lọc phòng theo khu vực, trạng thái, giá thuê và sức chứa để tìm phòng phù hợp.
        </p>
      </div>

      <div className="mt-8">
        <RoomFilter filters={filters} areas={areas} onChange={setFilters} />
      </div>

      {loading ? <p className="mt-8 text-sm text-slate-600">Đang tải dữ liệu...</p> : null}
      {error ? <p className="mt-8 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p> : null}
      {!loading && !error && !rooms.length ? (
        <p className="mt-8 rounded-md bg-slate-100 px-3 py-2 text-sm text-slate-600">
          Không tìm thấy phòng phù hợp.
        </p>
      ) : null}
      {!loading && !error && rooms.length ? (
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {rooms.map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      ) : null}
    </main>
  );
}
