"use client";

import { useEffect, useState } from "react";
import { getStatusLabel } from "@/lib/utils";

const statuses = ["", "NEW", "CONTACTED", "VIEWING_SCHEDULED", "DEAL_CLOSED", "CANCELLED"];

export function AdminBookingRequestsContent() {
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [status, setStatus] = useState("");
  const [q, setQ] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (q) params.set("q", q);
    const result = await fetch(`/api/admin/booking-requests?${params}`).then((response) => response.json());
    if (result.success) setRows(result.data);
    else setError(result.message || "Không tải được yêu cầu đặt phòng.");
  }

  useEffect(() => {
    load().catch(() => setError("Không tải được yêu cầu đặt phòng."));
  }, [status]);

  async function update(id: string, nextStatus: string, markRoomRented = false) {
    await fetch("/api/admin/booking-requests", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: nextStatus, markRoomRented })
    });
    await load();
  }

  return (
    <section className="rounded-lg border bg-white shadow-sm">
      <div className="border-b p-4">
        <h2 className="text-xl font-bold">Yêu cầu đặt phòng</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <select className="rounded-md border px-3 py-2" value={status} onChange={(event) => setStatus(event.target.value)}>
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item ? getStatusLabel(item) : "Tất cả trạng thái"}
              </option>
            ))}
          </select>
          <input className="rounded-md border px-3 py-2" placeholder="Tên khách/SĐT" value={q} onChange={(event) => setQ(event.target.value)} />
          <button className="rounded-md bg-slate-950 px-4 py-2 text-white" onClick={load}>Tìm</button>
        </div>
      </div>
      {error ? <p className="p-4 text-sm text-red-700">{error}</p> : null}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] text-left text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="p-3">Khách</th>
              <th>SĐT</th>
              <th>Phòng</th>
              <th>Ngày xem</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((row) => (
              <tr key={String(row.id)}>
                <td className="p-3">{String(row.customerName)}</td>
                <td>{String(row.phone)}</td>
                <td>{String((row.room as Record<string, unknown>)?.name ?? "")}</td>
                <td>{String(row.desiredDate).slice(0, 10)}</td>
                <td>{getStatusLabel(String(row.status))}</td>
                <td className="space-x-2">
                  <select className="rounded-md border px-2 py-1" defaultValue={String(row.status)} onChange={(event) => update(String(row.id), event.target.value)}>
                    {statuses.filter(Boolean).map((item) => (
                      <option key={item} value={item}>
                        {getStatusLabel(item)}
                      </option>
                    ))}
                  </select>
                  <button className="rounded-md border px-2 py-1" onClick={() => update(String(row.id), "DEAL_CLOSED", true)}>Chốt thuê</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
