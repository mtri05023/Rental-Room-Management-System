"use client";

import { usePathname } from "next/navigation";

export function Footer() {
  const pathname = usePathname();

  if (pathname.startsWith("/admin")) {
    return null;
  }

  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-200">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 md:grid-cols-3">
        <div>
          <p className="text-lg font-semibold text-white">Nha Tro Minh Bach</p>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Website thong tin nha tro, phong tro va tiep nhan yeu cau xem phong nhanh chong.
          </p>
        </div>
        <div className="text-sm leading-7 text-slate-400">
          <p className="font-medium text-white">Lien he mau</p>
          <p>Hotline: 0900 000 000</p>
          <p>Email: lienhe@nha-tro.local</p>
          <p>Dia chi: TP.HCM</p>
        </div>
        <div className="text-sm leading-7 text-slate-400">
          <p className="font-medium text-white">Thong tin</p>
          <p>Phong tro co anh ro rang</p>
          <p>Thong tin gia va tien ich minh bach</p>
          <p>Dat lich xem phong truc tuyen</p>
        </div>
      </div>
      <div className="border-t border-slate-800 px-4 py-4 text-center text-xs text-slate-500">
        Copyright 2026 Nha Tro Minh Bach. All rights reserved.
      </div>
    </footer>
  );
}
