"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  CalendarCheck,
  ChartNoAxesCombined,
  DoorOpen,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  Users,
  WalletCards,
  X
} from "lucide-react";
import { useEffect, useState } from "react";

const items = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/houses", label: "Nhà trọ", icon: Building2 },
  { href: "/admin/rooms", label: "Phòng trọ", icon: DoorOpen },
  { href: "/admin/amenities", label: "Tiện ích", icon: Sparkles },
  { href: "/admin/booking-requests", label: "Yêu cầu đặt phòng", icon: CalendarCheck },
  { href: "/admin/tenants", label: "Khách thuê", icon: Users },
  { href: "/admin/contracts", label: "Hợp đồng", icon: FileText },
  { href: "/admin/rent-payments", label: "Thu tiền trọ", icon: WalletCards },
  { href: "/admin/revenue", label: "Doanh thu", icon: ChartNoAxesCombined }
] as const;

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  return (
    <aside className="w-full border-b border-slate-200 bg-white lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r">
      <div className="flex items-center justify-between gap-3 p-4">
        <div>
          <p className="text-lg font-bold text-slate-950">Admin nhà trọ</p>
          <p className="text-xs text-slate-500">Quản lý vận hành</p>
        </div>
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 lg:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "Đóng menu admin" : "Mở menu admin"}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      <nav className={`${open ? "grid" : "hidden"} gap-1 px-3 pb-3 lg:grid`}>
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/admin" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active ? "bg-slate-950 text-white shadow-sm" : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {label}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={logout}
          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-700 transition hover:bg-red-50"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Đăng xuất
        </button>
      </nav>
    </aside>
  );
}
