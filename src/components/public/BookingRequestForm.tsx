"use client";

import type { FormEvent } from "react";
import { useEffect, useState } from "react";
import type { ApiResponse, RoomSummary } from "@/types/public";

type BookingFormState = {
  roomId: string;
  customerName: string;
  phone: string;
  email: string;
  desiredDate: string;
  note: string;
};

const initialState: BookingFormState = {
  roomId: "",
  customerName: "",
  phone: "",
  email: "",
  desiredDate: "",
  note: ""
};

export function BookingRequestForm({ roomId }: { roomId?: string }) {
  const [form, setForm] = useState<BookingFormState>({
    ...initialState,
    roomId: roomId ?? ""
  });
  const [rooms, setRooms] = useState<RoomSummary[]>([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setForm((current) => ({ ...current, roomId: roomId ?? current.roomId }));
  }, [roomId]);

  useEffect(() => {
    let ignore = false;

    async function loadRooms() {
      try {
        const response = await fetch("/api/rooms?status=AVAILABLE");
        const result = (await response.json()) as ApiResponse<RoomSummary[]>;

        if (!ignore && result.success && result.data) {
          setRooms(result.data);
        }
      } catch {
        if (!ignore) {
          setError("Không tải được danh sách phòng.");
        }
      } finally {
        if (!ignore) {
          setLoadingRooms(false);
        }
      }
    }

    loadRooms();

    return () => {
      ignore = true;
    };
  }, []);

  function updateField(key: keyof BookingFormState, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    setError(null);

    if (!form.roomId) {
      setError("Vui lòng chọn phòng.");
      return;
    }

    if (!form.customerName.trim()) {
      setError("Vui lòng nhập họ tên.");
      return;
    }

    if (!form.phone.trim()) {
      setError("Vui lòng nhập số điện thoại.");
      return;
    }

    if (!form.desiredDate) {
      setError("Vui lòng chọn ngày giờ muốn xem phòng.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/booking-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...form,
          desiredDate: new Date(form.desiredDate).toISOString()
        })
      });
      const result = (await response.json()) as ApiResponse<unknown>;

      if (!result.success) {
        setError(result.message || "Gửi yêu cầu thất bại.");
        return;
      }

      setMessage("Gửi yêu cầu thành công. Chủ trọ sẽ liên hệ với bạn sớm.");
      setForm({ ...initialState, roomId: roomId ?? "" });
    } catch {
      setError("Không thể gửi yêu cầu lúc này.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <h2 className="text-xl font-semibold text-slate-950">Gửi yêu cầu xem phòng</h2>
        <p className="mt-1 text-sm text-slate-600">
          Điền thông tin liên hệ, chủ trọ sẽ phản hồi sớm nhất có thể.
        </p>
      </div>

      {message ? (
        <div className="rounded-md bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{message}</div>
      ) : null}
      {error ? (
        <div className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</div>
      ) : null}

      <label className="block space-y-1 text-sm">
        <span className="font-medium text-slate-700">Phòng muốn xem</span>
        <select
          value={form.roomId}
          disabled={Boolean(roomId) || loadingRooms}
          onChange={(event) => updateField("roomId", event.target.value)}
          className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-slate-950 disabled:bg-slate-100"
        >
          <option value="">{loadingRooms ? "Đang tải dữ liệu..." : "Chọn phòng"}</option>
          {rooms.map((room) => (
            <option key={room.id} value={room.id}>
              {room.name} - {room.boardingHouse?.name}
            </option>
          ))}
          {roomId && !rooms.some((room) => room.id === roomId) ? (
            <option value={roomId}>Phòng đã chọn</option>
          ) : null}
        </select>
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1 text-sm">
          <span className="font-medium text-slate-700">Họ tên</span>
          <input
            value={form.customerName}
            onChange={(event) => updateField("customerName", event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-slate-950"
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="font-medium text-slate-700">Số điện thoại</span>
          <input
            value={form.phone}
            onChange={(event) => updateField("phone", event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-slate-950"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block space-y-1 text-sm">
          <span className="font-medium text-slate-700">Email</span>
          <input
            type="email"
            value={form.email}
            onChange={(event) => updateField("email", event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-slate-950"
          />
        </label>
        <label className="block space-y-1 text-sm">
          <span className="font-medium text-slate-700">Ngày giờ muốn xem</span>
          <input
            type="datetime-local"
            value={form.desiredDate}
            onChange={(event) => updateField("desiredDate", event.target.value)}
            className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-slate-950"
          />
        </label>
      </div>

      <label className="block space-y-1 text-sm">
        <span className="font-medium text-slate-700">Ghi chú</span>
        <textarea
          rows={4}
          value={form.note}
          onChange={(event) => updateField("note", event.target.value)}
          className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-slate-950"
        />
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-md bg-slate-950 px-4 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
      >
        {submitting ? "Đang gửi..." : "Gửi yêu cầu"}
      </button>
    </form>
  );
}
