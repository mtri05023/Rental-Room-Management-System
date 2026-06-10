import type { BookingRequestStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

const bookingRequestInclude = {
  room: {
    include: {
      boardingHouse: true,
      images: {
        orderBy: { sortOrder: "asc" }
      }
    }
  }
} satisfies Prisma.BookingRequestInclude;

export function getAllBookingRequests() {
  return prisma.bookingRequest.findMany({
    include: bookingRequestInclude,
    orderBy: { createdAt: "desc" }
  });
}

export function getBookingRequestById(id: string) {
  return prisma.bookingRequest.findUnique({
    where: { id },
    include: bookingRequestInclude
  });
}

export function createBookingRequest(data: Prisma.BookingRequestUncheckedCreateInput) {
  return prisma.bookingRequest.create({
    data,
    include: bookingRequestInclude
  });
}

export function updateBookingRequestStatus(
  id: string,
  data: {
    status?: BookingRequestStatus;
    internalNote?: string | null;
  }
) {
  return prisma.bookingRequest.update({
    where: { id },
    data,
    include: bookingRequestInclude
  });
}

export function deleteBookingRequest(id: string) {
  return prisma.bookingRequest.delete({
    where: { id }
  });
}
