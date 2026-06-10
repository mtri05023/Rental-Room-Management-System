import { PaymentStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type RevenueFilters = {
  month?: number;
  year?: number;
  houseId?: string;
  status?: PaymentStatus;
};

export async function getRevenueReport(filters: RevenueFilters) {
  const now = new Date();
  const month = filters.month || now.getMonth() + 1;
  const year = filters.year || now.getFullYear();

  const where: Prisma.RentPaymentWhereInput = {
    month,
    year,
    status: filters.status,
    contract: filters.houseId
      ? {
          room: {
            boardingHouseId: filters.houseId
          }
        }
      : undefined
  };

  const payments = await prisma.rentPayment.findMany({
    where,
    include: {
      contract: {
        include: {
          tenant: true,
          room: {
            include: {
              boardingHouse: true
            }
          }
        }
      }
    },
    orderBy: [{ year: "desc" }, { month: "desc" }]
  });

  const expectedRevenue = payments.reduce((sum, payment) => sum + Number(payment.amount), 0);
  const paidRevenue = payments.reduce((sum, payment) => sum + Number(payment.paidAmount), 0);

  return {
    month,
    year,
    expectedRevenue,
    paidRevenue,
    unpaidRevenue: expectedRevenue - paidRevenue,
    paidPaymentCount: payments.filter((payment) => payment.status === PaymentStatus.PAID).length,
    unpaidPaymentCount: payments.filter((payment) => payment.status !== PaymentStatus.PAID).length,
    payments
  };
}
