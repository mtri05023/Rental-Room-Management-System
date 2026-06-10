import Link from "next/link";
import type { BoardingHouseSummary } from "@/types/public";

export function HouseCard({ house }: { house: BoardingHouseSummary }) {
  return (
    <article className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[16/10] bg-slate-100">
        <img
          src={house.thumbnail || "/images/placeholder-house.svg"}
          alt={house.name}
          className="h-full w-full object-cover"
        />
      </div>
      <div className="space-y-3 p-4">
        <div>
          <h3 className="line-clamp-1 text-lg font-semibold text-slate-950">{house.name}</h3>
          <p className="mt-1 line-clamp-1 text-sm text-slate-600">{house.address}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {house.area ? (
            <span className="rounded-full bg-sky-50 px-2.5 py-1 font-medium text-sky-700">
              {house.area}
            </span>
          ) : null}
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-700">
            {house._count?.rooms ?? house.rooms?.length ?? 0} phòng
          </span>
        </div>
        <p className="line-clamp-2 min-h-10 text-sm leading-5 text-slate-600">
          {house.description || "Thông tin nhà trọ đang được cập nhật."}
        </p>
        <Link
          href={`/houses/${house.id}`}
          className="inline-flex w-full items-center justify-center rounded-md bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Xem chi tiết
        </Link>
      </div>
    </article>
  );
}
