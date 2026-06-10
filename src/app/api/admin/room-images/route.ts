import { NextRequest } from "next/server";
import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { ensureAdmin } from "@/lib/admin-api";
import { errorResponse, getErrorMessage, successResponse } from "@/lib/api-response";
import { isNonEmptyString } from "@/lib/validations";
import { prisma } from "@/lib/prisma";

const uploadDir = path.join(process.cwd(), "public", "uploads", "rooms");
const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

function getExtension(file: File) {
  const byName = path.extname(file.name).toLowerCase();
  if (byName) return byName;
  if (file.type === "image/png") return ".png";
  if (file.type === "image/webp") return ".webp";
  if (file.type === "image/gif") return ".gif";
  return ".jpg";
}

export async function POST(request: NextRequest) {
  const { response } = await ensureAdmin(request);
  if (response) return response;
  try {
    const contentType = request.headers.get("content-type") || "";
    let roomId = "";
    let imageUrl = "";
    let altText: string | undefined;
    let isMain = false;
    let sortOrder = 0;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      roomId = String(formData.get("roomId") || "");
      altText = String(formData.get("altText") || "").trim() || undefined;
      isMain = formData.get("isMain") === "true";
      sortOrder = Number(formData.get("sortOrder")) || 0;

      const file = formData.get("file");
      if (!(file instanceof File)) return errorResponse("Vui long chon file anh");
      if (!allowedTypes.has(file.type)) return errorResponse("Chi ho tro JPG, PNG, WEBP hoac GIF");
      if (file.size > 5 * 1024 * 1024) return errorResponse("Anh khong duoc vuot qua 5MB");

      await mkdir(uploadDir, { recursive: true });
      const filename = `${randomUUID()}${getExtension(file)}`;
      await writeFile(path.join(uploadDir, filename), Buffer.from(await file.arrayBuffer()));
      imageUrl = `/uploads/rooms/${filename}`;
    } else {
      const body = await request.json();
      roomId = body.roomId;
      imageUrl = body.imageUrl;
      altText = isNonEmptyString(body.altText) ? body.altText.trim() : undefined;
      isMain = Boolean(body.isMain);
      sortOrder = Number(body.sortOrder) || 0;
    }

    if (!isNonEmptyString(roomId) || !isNonEmptyString(imageUrl)) {
      return errorResponse("roomId va imageUrl la bat buoc");
    }

    if (isMain) {
      await prisma.roomImage.updateMany({ where: { roomId }, data: { isMain: false } });
    }
    return successResponse(await prisma.roomImage.create({
      data: {
        roomId,
        imageUrl: imageUrl.trim(),
        altText,
        isMain,
        sortOrder
      }
    }), 201);
  } catch (error) {
    return errorResponse(getErrorMessage(error), 500);
  }
}
