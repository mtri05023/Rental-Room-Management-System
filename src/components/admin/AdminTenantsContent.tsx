"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { formatMoney, getStatusLabel } from "@/lib/utils";

type Payment = {
  id: string;
  month: number;
  year: number;
  amount: string | number;
  paidAmount: string | number;
  status: string;
  paidDate?: string | null;
  note?: string | null;
};

type Contract = {
  id: string;
  monthlyRent: string | number;
  deposit: string | number;
  status: string;
  startDate: string;
  endDate?: string | null;
  room?: {
    id: string;
    name: string;
    boardingHouse?: {
      name: string;
      area?: string | null;
    } | null;
  } | null;
  payments: Payment[];
};

type Tenant = {
  id: string;
  fullName: string;
  phone: string;
  email?: string | null;
  identityNumber?: string | null;
  note?: string | null;
  contracts: Contract[];
};

type ApiResponse<T> = {
  success: boolean;
  data?: T;
  message?: string;
};

const emptyForm = {
  fullName: "",
  phone: "",
  email: "",
  identityNumber: "",
  note: ""
};

function getMainContract(tenant: Tenant) {
  return tenant.contracts.find((contract) => contract.status === "ACTIVE") ?? tenant.contracts[0] ?? null;
}

function getCurrentPayment(contract: Contract | null) {
  if (!contract?.payments.length) return null;
  const now = new Date();
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();
  return (
    contract.payments.find((payment) => payment.month === currentMonth && payment.year === currentYear) ??
    contract.payments[0]
  );
}

export function AdminTenantsContent() {
  const [rows, setRows] = useState<Tenant[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState<Tenant | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const tableRows = useMemo(
    () =>
      rows.map((tenant) => {
        const contract = getMainContract(tenant);
        const payment = getCurrentPayment(contract);
        const amount = Number(payment?.amount ?? contract?.monthlyRent ?? 0);
        const paidAmount = Number(payment?.paidAmount ?? 0);
        return {
          tenant,
          contract,
          payment,
          amount,
          paidAmount,
          missingAmount: Math.max(amount - paidAmount, 0)
        };
      }),
    [rows]
  );

  async function loadRows() {
    setLoading(true);
    const response = await fetch("/api/admin/tenants");
    const result = (await response.json()) as ApiResponse<Tenant[]>;
    setLoading(false);
    if (result.success) setRows(result.data ?? []);
    else setError(result.message || "Không tải được danh sách khách thuê.");
  }

  useEffect(() => {
    loadRows().catch(() => setError("Không tải được danh sách khách thuê."));
  }, []);

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setMessage("");
    setError("");
    setShowForm(true);
  }

  function openEdit(tenant: Tenant) {
    setEditing(tenant);
    setForm({
      fullName: tenant.fullName ?? "",
      phone: tenant.phone ?? "",
      email: tenant.email ?? "",
      identityNumber: tenant.identityNumber ?? "",
      note: tenant.note ?? ""
    });
    setMessage("");
    setError("");
    setShowForm(true);
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    setError("");

    const response = await fetch(editing ? `/api/admin/tenants/${editing.id}` : "/api/admin/tenants", {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });
    const result = (await response.json()) as ApiResponse<Tenant>;

    if (!result.success) {
      setError(result.message || "Lưu khách thuê thất bại.");
      return;
    }

    setShowForm(false);
    setEditing(null);
    setForm(emptyForm);
    setMessage("Đã lưu thông tin khách thuê.");
    await loadRows();
  }

  async function remove(tenant: Tenant) {
    if (!confirm(`Xóa khách thuê ${tenant.fullName}?`)) return;
    const response = await fetch(`/api/admin/tenants/${tenant.id}`, { method: "DELETE" });
    const result = (await response.json()) as ApiResponse<{ id: string }>;
    if (!result.success) {
      setError(result.message || "Xóa khách thuê thất bại.");
      return;
    }
    setMessage("Đã xóa khách thuê.");
    await loadRows();
  }

  return (
    <section className="space-y-6">
      <div className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b p-4">
          <div>
            <h1 className="text-xl font-bold text-slate-950">Khách thuê</h1>
            <p className="mt-1 text-sm text-slate-600">
              Hiển thị thông tin khách, phòng đang thuê, tiền phòng và trạng thái thu tiền.
            </p>
          </div>
          <button
            className="rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            onClick={openCreate}
          >
            Thêm khách thuê
          </button>
        </div>

        {message ? <p className="mx-4 mt-4 rounded-md bg-emerald-50 p-2 text-sm text-emerald-700">{message}</p> : null}
        {error ? <p className="mx-4 mt-4 rounded-md bg-red-50 p-2 text-sm text-red-700">{error}</p> : null}
        {loading ? <p className="p-4 text-sm text-slate-600">Đang tải dữ liệu...</p> : null}
        {!loading && !rows.length ? <p className="p-4 text-sm text-slate-600">Chưa có khách thuê.</p> : null}

        {tableRows.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1280px] text-left text-sm">
              <thead className="bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-4 py-3 font-semibold">Khách thuê</th>
                  <th className="px-4 py-3 font-semibold">Số điện thoại</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">CCCD/CMND</th>
                  <th className="px-4 py-3 font-semibold">Nhà trọ</th>
                  <th className="px-4 py-3 font-semibold">Số phòng</th>
                  <th className="px-4 py-3 font-semibold">Tiền phòng</th>
                  <th className="px-4 py-3 font-semibold">Trạng thái thuê</th>
                  <th className="px-4 py-3 font-semibold">Kỳ thu tiền</th>
                  <th className="px-4 py-3 font-semibold">Đã thu</th>
                  <th className="px-4 py-3 font-semibold">Còn thiếu</th>
                  <th className="px-4 py-3 font-semibold">Trạng thái thu tiền</th>
                  <th className="px-4 py-3 font-semibold">Ghi chú</th>
                  <th className="px-4 py-3 font-semibold">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {tableRows.map(({ tenant, contract, payment, amount, paidAmount, missingAmount }) => (
                  <tr key={tenant.id}>
                    <td className="px-4 py-3 font-medium text-slate-950">{tenant.fullName}</td>
                    <td className="px-4 py-3">{tenant.phone}</td>
                    <td className="px-4 py-3">{tenant.email || "-"}</td>
                    <td className="px-4 py-3">{tenant.identityNumber || "-"}</td>
                    <td className="px-4 py-3">{contract?.room?.boardingHouse?.name || "Chưa có"}</td>
                    <td className="px-4 py-3">{contract?.room?.name || "Chưa có"}</td>
                    <td className="px-4 py-3">{formatMoney(amount)}</td>
                    <td className="px-4 py-3">{getStatusLabel(contract?.status) || "Chưa có hợp đồng"}</td>
                    <td className="px-4 py-3">{payment ? `Tháng ${payment.month}/${payment.year}` : "Chưa tạo khoản thu"}</td>
                    <td className="px-4 py-3">{formatMoney(paidAmount)}</td>
                    <td className="px-4 py-3">{formatMoney(missingAmount)}</td>
                    <td className="px-4 py-3">{payment ? getStatusLabel(payment.status) : "Chưa thu"}</td>
                    <td className="px-4 py-3">{tenant.note || "-"}</td>
                    <td className="space-x-2 px-4 py-3">
                      <button className="rounded-md border px-3 py-1" onClick={() => openEdit(tenant)}>
                        Sửa
                      </button>
                      <button className="rounded-md border border-red-200 px-3 py-1 text-red-700" onClick={() => remove(tenant)}>
                        Xóa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>

      {showForm ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/40 px-4 py-8">
          <form onSubmit={submit} className="w-full max-w-2xl rounded-lg border border-slate-200 bg-white p-5 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <h2 className="text-xl font-bold text-slate-950">
                {editing ? "Sửa khách thuê" : "Thêm khách thuê"}
              </h2>
              <button type="button" className="rounded-md border px-3 py-1 text-sm" onClick={() => setShowForm(false)}>
                Đóng
              </button>
            </div>

            {error ? <p className="mt-3 rounded-md bg-red-50 p-2 text-sm text-red-700">{error}</p> : null}

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <label className="block text-sm font-medium text-slate-700">
                Họ tên
                <input className="mt-1 w-full rounded-md border px-3 py-2" value={form.fullName} onChange={(event) => setForm({ ...form, fullName: event.target.value })} />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Số điện thoại
                <input className="mt-1 w-full rounded-md border px-3 py-2" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Email
                <input className="mt-1 w-full rounded-md border px-3 py-2" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                CCCD/CMND
                <input className="mt-1 w-full rounded-md border px-3 py-2" value={form.identityNumber} onChange={(event) => setForm({ ...form, identityNumber: event.target.value })} />
              </label>
              <label className="block text-sm font-medium text-slate-700 md:col-span-2">
                Ghi chú
                <textarea className="mt-1 w-full rounded-md border px-3 py-2" rows={3} value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} />
              </label>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button type="button" className="rounded-md border px-4 py-2 text-sm" onClick={() => setShowForm(false)}>
                Hủy
              </button>
              <button className="rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white">
                Lưu
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </section>
  );
}
