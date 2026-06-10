"use client";

export type RoomFilterState = {
  area: string;
  status: string;
  minPrice: string;
  maxPrice: string;
  capacity: string;
};

type RoomFilterProps = {
  filters: RoomFilterState;
  areas: string[];
  onChange: (filters: RoomFilterState) => void;
};

export function RoomFilter({ filters, areas, onChange }: RoomFilterProps) {
  function updateFilter(key: keyof RoomFilterState, value: string) {
    onChange({ ...filters, [key]: value });
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-5">
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Khu vực</span>
          <select
            value={filters.area}
            onChange={(event) => updateFilter("area", event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-slate-950"
          >
            <option value="">Tất cả khu vực</option>
            {areas.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Trạng thái</span>
          <select
            value={filters.status}
            onChange={(event) => updateFilter("status", event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-slate-950"
          >
            <option value="">Tất cả</option>
            <option value="AVAILABLE">Còn trống</option>
            <option value="MAINTENANCE">Bảo trì</option>
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Giá thấp nhất</span>
          <input
            type="number"
            min="0"
            value={filters.minPrice}
            onChange={(event) => updateFilter("minPrice", event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-slate-950"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Giá cao nhất</span>
          <input
            type="number"
            min="0"
            value={filters.maxPrice}
            onChange={(event) => updateFilter("maxPrice", event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-slate-950"
          />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium text-slate-700">Sức chứa</span>
          <input
            type="number"
            min="1"
            value={filters.capacity}
            onChange={(event) => updateFilter("capacity", event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-slate-950"
          />
        </label>
      </div>
    </div>
  );
}
