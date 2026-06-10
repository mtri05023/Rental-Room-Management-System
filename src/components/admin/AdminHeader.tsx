"use client";

import { usePathname } from "next/navigation";

const titles = [
  { href: "/admin", title: "Dashboard", description: "Tổng quan phòng, hợp đồng và doanh thu" },
  { href: "/admin/houses", title: "Nhà trọ", description: "Quản lý thông tin nhà trọ" },
  { href: "/admin/rooms", title: "Phòng trọ", description: "Quản lý phòng, trạng thái và hình ảnh" },
  { href: "/admin/amenities", title: "Tiện ích", description: "Danh mục tiện ích cho phòng trọ" },
  { href: "/admin/booking-requests", title: "Yêu cầu đặt phòng", description: "Theo dõi khách gửi yêu cầu xem phòng" },
  { href: "/admin/tenants", title: "Khách thuê", description: "Quản lý hồ sơ khách thuê" },
  { href: "/admin/contracts", title: "Hợp đồng", description: "Theo dõi hợp đồng thuê phòng" },
  { href: "/admin/rent-payments", title: "Thu tiền trọ", description: "Quản lý các khoản phải thu theo tháng" },
  { href: "/admin/revenue", title: "Doanh thu", description: "Báo cáo doanh thu và xuất Excel" }
] as const;

function getPageTitle(pathname: string) {
  return titles.find((item) => pathname === item.href || (item.href !== "/admin" && pathname.startsWith(item.href))) ?? titles[0];
}

export function AdminHeader() {
  const pathname = usePathname();
  const page = getPageTitle(pathname);

  return (
    <header className="border-b border-slate-200 bg-white px-4 py-4 lg:px-6">
      <p className="text-sm font-medium text-cyan-700">Quản trị nội bộ</p>
      <div className="mt-1 flex flex-col gap-1 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">{page.title}</h1>
          <p className="mt-1 text-sm text-slate-500">{page.description}</p>
        </div>
        <p className="text-xs text-slate-400">{pathname}</p>
      </div>
    </header>
  );
}
