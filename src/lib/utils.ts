import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value: number | string) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return "Liên hệ";
  }

  return `${new Intl.NumberFormat("vi-VN").format(amount)}đ/tháng`;
}

export function formatMoney(value: number | string | null | undefined) {
  const amount = Number(value ?? 0);
  if (!Number.isFinite(amount)) return "0đ";
  return `${new Intl.NumberFormat("vi-VN").format(amount)}đ`;
}

export function getStatusLabel(status: string | null | undefined) {
  if (!status) return "";

  const labels: Record<string, string> = {
    AVAILABLE: "Còn trống",
    RENTED: "Đã thuê",
    MAINTENANCE: "Bảo trì",
    ACTIVE: "Đang thuê",
    ENDED: "Đã kết thúc",
    CANCELLED: "Đã hủy",
    UNPAID: "Chưa thu",
    PARTIAL: "Thu một phần",
    PAID: "Đã thu đủ",
    NEW: "Mới",
    CONTACTED: "Đã liên hệ",
    VIEWING_SCHEDULED: "Đã hẹn xem phòng",
    DEAL_CLOSED: "Đã chốt thuê"
  };

  return labels[status] ?? status;
}

export function getRoomStatusLabel(status: string) {
  return getStatusLabel(status);
}

export function getRoomStatusClassName(status: string) {
  const classes: Record<string, string> = {
    AVAILABLE: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    RENTED: "bg-slate-100 text-slate-600 ring-slate-200",
    MAINTENANCE: "bg-amber-50 text-amber-700 ring-amber-200"
  };

  return classes[status] ?? "bg-slate-100 text-slate-700 ring-slate-200";
}
