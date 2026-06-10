import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export function getAllAmenities() {
  return prisma.amenity.findMany({
    orderBy: { name: "asc" }
  });
}

export function createAmenity(data: Prisma.AmenityCreateInput) {
  return prisma.amenity.create({ data });
}

export function updateAmenity(id: string, data: Prisma.AmenityUpdateInput) {
  return prisma.amenity.update({
    where: { id },
    data
  });
}

export function deleteAmenity(id: string) {
  return prisma.amenity.delete({
    where: { id }
  });
}
