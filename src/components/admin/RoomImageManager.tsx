"use client";

import Link from "next/link";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";

type RoomImage = {
  id: string;
  imageUrl: string;
  altText?: string | null;
  isMain: boolean;
  sortOrder: number;
};

type RoomDetail = {
  id: string;
  name: string;
  images: RoomImage[];
};

type ApiResponse<T> = {
  success: boolean;
  data?: T;
  message?: string;
};

export function RoomImageManager({ roomId }: { roomId: string }) {
  const [room, setRoom] = useState<RoomDetail | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [altText, setAltText] = useState("");
  const [isMain, setIsMain] = useState(false);
  const [sortOrder, setSortOrder] = useState("0");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const filePreview = useMemo(() => (file ? URL.createObjectURL(file) : ""), [file]);
  const previewUrl = filePreview || imageUrl;

  useEffect(() => {
    return () => {
      if (filePreview) URL.revokeObjectURL(filePreview);
    };
  }, [filePreview]);

  async function loadRoom() {
    setLoading(true);
    const response = await fetch(`/api/admin/rooms/${roomId}`);
    const result = (await response.json()) as ApiResponse<RoomDetail>;
    setLoading(false);
    if (result.success && result.data) {
      setRoom(result.data);
    } else {
      setError(result.message || "Khong tai duoc thong tin phong.");
    }
  }

  useEffect(() => {
    loadRoom().catch(() => setError("Khong tai duoc thong tin phong."));
  }, [roomId]);

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0] ?? null;
    setFile(selected);
    if (selected) setImageUrl("");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");

    let response: Response;
    if (file) {
      const formData = new FormData();
      formData.set("roomId", roomId);
      formData.set("file", file);
      formData.set("altText", altText);
      formData.set("isMain", String(isMain));
      formData.set("sortOrder", sortOrder);
      response = await fetch("/api/admin/room-images", { method: "POST", body: formData });
    } else {
      response = await fetch("/api/admin/room-images", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId, imageUrl, altText, isMain, sortOrder })
      });
    }

    const result = (await response.json()) as ApiResponse<RoomImage>;
    setSaving(false);

    if (!result.success) {
      setError(result.message || "Luu anh that bai.");
      return;
    }

    setFile(null);
    setImageUrl("");
    setAltText("");
    setIsMain(false);
    setSortOrder("0");
    setMessage("Da them anh phong.");
    await loadRoom();
  }

  async function updateImage(imageId: string, data: Partial<RoomImage>) {
    setMessage("");
    setError("");
    const response = await fetch(`/api/admin/room-images/${imageId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    });
    const result = (await response.json()) as ApiResponse<RoomImage>;
    if (!result.success) {
      setError(result.message || "Cap nhat anh that bai.");
      return;
    }
    await loadRoom();
  }

  async function removeImage(imageId: string) {
    if (!confirm("Xoa anh nay?")) return;
    const response = await fetch(`/api/admin/room-images/${imageId}`, { method: "DELETE" });
    const result = (await response.json()) as ApiResponse<{ id: string }>;
    if (!result.success) {
      setError(result.message || "Xoa anh that bai.");
      return;
    }
    setMessage("Da xoa anh.");
    await loadRoom();
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Anh phong tro</h1>
          <p className="mt-1 text-sm text-slate-600">
            {loading ? "Dang tai..." : room ? room.name : "Khong tim thay phong"}
          </p>
        </div>
        <Link href="/admin/rooms" className="rounded-md border px-4 py-2 text-sm font-semibold">
          Quay lai danh sach phong
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <form onSubmit={submit} className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-950">Them anh</h2>
          {message ? <p className="mt-3 rounded-md bg-emerald-50 p-2 text-sm text-emerald-700">{message}</p> : null}
          {error ? <p className="mt-3 rounded-md bg-red-50 p-2 text-sm text-red-700">{error}</p> : null}

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Chon file anh
              <input
                className="mt-1 w-full rounded-md border px-3 py-2"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={chooseFile}
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Hoac nhap URL anh
              <input
                className="mt-1 w-full rounded-md border px-3 py-2"
                value={imageUrl}
                onChange={(event) => {
                  setImageUrl(event.target.value);
                  if (event.target.value) setFile(null);
                }}
                placeholder="/images/placeholder-room.svg"
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Mo ta anh
              <input
                className="mt-1 w-full rounded-md border px-3 py-2"
                value={altText}
                onChange={(event) => setAltText(event.target.value)}
              />
            </label>
            <label className="block text-sm font-medium text-slate-700">
              Thu tu sap xep
              <input
                className="mt-1 w-full rounded-md border px-3 py-2"
                type="number"
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
              />
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
              <input type="checkbox" checked={isMain} onChange={(event) => setIsMain(event.target.checked)} />
              Dat lam anh chinh
            </label>
          </div>

          <div className="mt-5">
            <button
              className="rounded-md bg-slate-950 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
              disabled={saving || (!file && !imageUrl)}
            >
              {saving ? "Dang luu..." : "Luu anh"}
            </button>
          </div>
        </form>

        <aside className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-950">Xem truoc</h2>
          <div className="mt-4 aspect-[4/3] overflow-hidden rounded-lg border bg-slate-100">
            {previewUrl ? (
              <img src={previewUrl} alt="Preview" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center px-4 text-center text-sm text-slate-500">
                Chon file hoac nhap URL de xem anh tai day.
              </div>
            )}
          </div>
          {file ? <p className="mt-3 break-all text-xs text-slate-600">{file.name}</p> : null}
        </aside>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-bold text-slate-950">Danh sach anh</h2>
        {!loading && !room?.images.length ? <p className="mt-4 text-sm text-slate-600">Phong nay chua co anh.</p> : null}
        {room?.images.length ? (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[...room.images].sort((a, b) => a.sortOrder - b.sortOrder).map((image) => (
              <div key={image.id} className="overflow-hidden rounded-lg border border-slate-200">
                <div className="aspect-[4/3] bg-slate-100">
                  <img src={image.imageUrl} alt={image.altText || room.name} className="h-full w-full object-cover" />
                </div>
                <div className="space-y-3 p-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className={image.isMain ? "font-semibold text-emerald-700" : "text-slate-600"}>
                      {image.isMain ? "Anh chinh" : "Anh phu"}
                    </span>
                    <button className="rounded-md border px-2 py-1" onClick={() => updateImage(image.id, { isMain: true })}>
                      Chon chinh
                    </button>
                  </div>
                  <label className="block text-xs font-medium text-slate-600">
                    Thu tu
                    <input
                      className="mt-1 w-full rounded-md border px-2 py-1"
                      type="number"
                      defaultValue={image.sortOrder}
                      onBlur={(event) => updateImage(image.id, { sortOrder: Number(event.target.value) })}
                    />
                  </label>
                  <button className="rounded-md border border-red-200 px-3 py-1 text-red-700" onClick={() => removeImage(image.id)}>
                    Xoa
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </section>
    </section>
  );
}
