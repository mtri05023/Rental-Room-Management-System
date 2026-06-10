"use client";

import { useState } from "react";
import type { RoomImageSummary } from "@/types/public";

export function RoomGallery({ images, roomName }: { images?: RoomImageSummary[]; roomName: string }) {
  const sortedImages = images?.length
    ? [...images].sort((a, b) => Number(b.isMain) - Number(a.isMain) || a.sortOrder - b.sortOrder)
    : [
        {
          id: "placeholder",
          imageUrl: "/images/placeholder-room.svg",
          altText: roomName,
          isMain: true,
          sortOrder: 0
        }
      ];
  const [activeImage, setActiveImage] = useState(sortedImages[0]);

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
        <img
          src={activeImage.imageUrl}
          alt={activeImage.altText || roomName}
          className="h-full w-full object-cover"
        />
        {activeImage.isMain ? (
          <span className="absolute left-3 top-3 rounded-full bg-slate-950/85 px-2.5 py-1 text-xs font-semibold text-white">
            Ảnh chính
          </span>
        ) : null}
      </div>
      {sortedImages.length > 1 ? (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {sortedImages.map((image) => (
            <button
              key={image.id}
              type="button"
              onClick={() => setActiveImage(image)}
              className={`relative aspect-square overflow-hidden rounded-md border-2 transition ${
                activeImage.id === image.id ? "border-cyan-700" : "border-slate-200 hover:border-slate-400"
              }`}
              aria-label={`Xem ảnh ${image.altText || roomName}`}
            >
              <img
                src={image.imageUrl}
                alt={image.altText || roomName}
                className="h-full w-full object-cover"
              />
              {image.isMain ? (
                <span className="absolute bottom-1 left-1 rounded bg-slate-950/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  Chính
                </span>
              ) : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
