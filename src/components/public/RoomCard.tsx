import Link from "next/link";
import { formatCurrency, formatMoney, getRoomStatusClassName, getRoomStatusLabel } from "@/lib/utils";
import type { RoomSummary } from "@/types/public";

export function RoomCard({ room }: { room: RoomSummary }) {
  const mainImage =
    room.images?.find((image) => image.isMain) ?? room.images?.[0];

  return (
    <article className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[16/10] bg-slate-100">
        <img
          src={mainImage?.imageUrl || "/images/placeholder-room.svg"}
          alt={mainImage?.altText || room.name}
          className="h-full w-full object-cover"
        />
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${getRoomStatusClassName(room.status)}`}
        >
          {getRoomStatusLabel(room.status)}
        </span>
      </div>
      <div className="space-y-3 p-4">
        <div>
          <h3 className="line-clamp-1 text-lg font-semibold text-slate-950">{room.name}</h3>
          <p className="mt-1 line-clamp-1 text-sm text-slate-600">
            {room.boardingHouse?.name}
            {room.boardingHouse?.area ? ` - ${room.boardingHouse.area}` : ""}
          </p>
        </div>
        <div className="space-y-1">
          <p className="text-xl font-bold text-slate-950">{formatCurrency(room.price)}</p>
          <p className="text-sm font-medium text-cyan-700">Tiền cọc: {formatMoney(room.deposit ?? room.price)}</p>
        </div>
        <div className="grid grid-cols-2 gap-2 text-sm text-slate-600">
          <span>{room.area} m²</span>
          <span>{room.capacity} người</span>
        </div>
        {room.amenities?.length ? (
          <div className="flex flex-wrap gap-1.5">
            {room.amenities.slice(0, 4).map((item) => (
              <span
                key={item.amenity.id}
                className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-700"
              >
                {item.amenity.name}
              </span>
            ))}
          </div>
        ) : null}
        <Link
          href={`/rooms/${room.id}`}
          className="inline-flex w-full items-center justify-center rounded-md bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Xem chi tiết
        </Link>
      </div>
    </article>
  );
}
