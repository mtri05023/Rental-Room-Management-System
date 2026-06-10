"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";

const navItems = [
  { href: "/", label: "Trang chủ" },
  { href: "/houses", label: "Nhà trọ" },
  { href: "/rooms", label: "Phòng trọ" },
  { href: "/booking-request", label: "Gửi yêu cầu" }
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex min-h-16 items-center justify-between gap-3">
          <Link href="/" className="text-lg font-bold text-slate-950" onClick={() => setOpen(false)}>
            Nhà Trọ Minh Bạch
          </Link>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-slate-700 hover:bg-slate-50 md:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? "Đóng menu" : "Mở menu"}
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
          <nav className="hidden items-center gap-2 text-sm text-slate-700 md:flex">
            {navItems.map((item) => {
              const active = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-md px-3 py-2 font-medium transition ${
                    active ? "bg-slate-950 text-white" : "hover:bg-slate-100"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/admin/login"
              className="rounded-md bg-cyan-700 px-3 py-2 font-medium text-white hover:bg-cyan-800"
            >
              Admin
            </Link>
          </nav>
        </div>
        {open ? (
          <nav className="grid gap-2 border-t border-slate-200 py-3 text-sm text-slate-700 md:hidden">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-md px-3 py-2 font-medium ${
                pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))
                  ? "bg-slate-950 text-white"
                  : "hover:bg-slate-100"
              }`}
              onClick={() => setOpen(false)}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/admin/login"
            className="rounded-md bg-cyan-700 px-3 py-2 font-medium text-white hover:bg-cyan-800"
            onClick={() => setOpen(false)}
          >
            Admin
          </Link>
        </nav>
        ) : null}
      </div>
    </header>
  );
}
