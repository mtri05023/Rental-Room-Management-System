"use client";

import { useEffect, useState } from "react";
import { formatCurrency } from "@/lib/utils";

export function AdminRevenueContent() {
  const now = new Date();
  const [month, setMonth] = useState(String(now.getMonth() + 1));
  const [year, setYear] = useState(String(now.getFullYear()));
  const [report, setReport] = useState<Record<string, unknown> | null>(null);

  async function load() {
    const result = await fetch(`/api/admin/revenue?month=${month}&year=${year}`).then((r) => r.json());
    if (result.success) setReport(result.data);
  }

  useEffect(() => {
    load().catch(() => undefined);
  }, []);

  const payments = (report?.payments as Record<string, unknown>[] | undefined) ?? [];

  return (
    <div className="space-y-6">
      <div className="rounded-lg border bg-white p-4 shadow-sm">
        <h2 className="text-xl font-bold">Doanh thu</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          <input className="rounded-md border px-3 py-2" type="number" min="1" max="12" value={month} onChange={(e) => setMonth(e.target.value)} />
          <input className="rounded-md border px-3 py-2" type="number" value={year} onChange={(e) => setYear(e.target.value)} />
          <button className="rounded-md bg-slate-950 px-4 py-2 text-white" onClick={load}>Lọc</button>
          <a className="rounded-md border px-4 py-2" href={`/api/admin/revenue/export?month=${month}&year=${year}`}>Xuất Excel doanh thu tháng</a>
        </div>
      </div>
      {report ? (
        <div className="grid gap-4 md:grid-cols-3">
          <Card label="Tổng phải thu" value={formatCurrency(String(report.expectedRevenue ?? 0))} />
          <Card label="Đã thu" value={formatCurrency(String(report.paidRevenue ?? 0))} />
          <Card label="Chưa thu" value={formatCurrency(String(report.unpaidRevenue ?? 0))} />
        </div>
      ) : null}
      <section className="overflow-hidden rounded-lg border bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead className="bg-slate-50"><tr><th className="p-3">Nhà trọ</th><th>Phòng</th><th>Khách</th><th>SĐT</th><th>Tháng/Năm</th><th>Phải thu</th><th>Đã thu</th><th>Còn thiếu</th><th>Trạng thái</th><th>Ghi chú</th></tr></thead>
            <tbody className="divide-y">
              {payments.map((payment) => {
                const contract = payment.contract as Record<string, unknown>;
                const room = contract.room as Record<string, unknown>;
                const house = room.boardingHouse as Record<string, unknown>;
                const tenant = contract.tenant as Record<string, unknown>;
                const amount = Number(payment.amount);
                const paid = Number(payment.paidAmount);
                return (
                  <tr key={String(payment.id)}>
                    <td className="p-3">{String(house.name)}</td><td>{String(room.name)}</td><td>{String(tenant.fullName)}</td><td>{String(tenant.phone)}</td><td>{String(payment.month)}/{String(payment.year)}</td><td>{formatCurrency(amount)}</td><td>{formatCurrency(paid)}</td><td>{formatCurrency(amount - paid)}</td><td>{String(payment.status)}</td><td>{String(payment.note ?? "")}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Card({ label, value }: { label: string; value: string }) {
  return <div className="rounded-lg border bg-white p-5 shadow-sm"><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-2xl font-bold">{value}</p></div>;
}
