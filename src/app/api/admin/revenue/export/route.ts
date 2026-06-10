import { NextRequest, NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { PaymentStatus } from "@prisma/client";
import { ensureAdmin } from "@/lib/admin-api";
import { getRevenueReport } from "@/lib/revenue";

function paymentLabel(status: string) {
  return {
    UNPAID: "Chua thu",
    PARTIAL: "Thu mot phan",
    PAID: "Da thu"
  }[status] ?? status;
}

export async function GET(request: NextRequest) {
  const { response } = await ensureAdmin(request);
  if (response) return response;

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const report = await getRevenueReport({
    month: Number(searchParams.get("month")) || undefined,
    year: Number(searchParams.get("year")) || undefined,
    houseId: searchParams.get("houseId") || undefined,
    status: status && Object.values(PaymentStatus).includes(status as PaymentStatus) ? status as PaymentStatus : undefined
  });

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("Doanh thu");
  sheet.columns = [
    { header: "STT", key: "index", width: 8 },
    { header: "Nha tro", key: "house", width: 24 },
    { header: "Phong", key: "room", width: 22 },
    { header: "Khach thue", key: "tenant", width: 24 },
    { header: "So dien thoai", key: "phone", width: 18 },
    { header: "Thang", key: "month", width: 10 },
    { header: "Nam", key: "year", width: 10 },
    { header: "Tien phai thu", key: "amount", width: 18 },
    { header: "Tien da thu", key: "paidAmount", width: 18 },
    { header: "Con thieu", key: "missing", width: 18 },
    { header: "Trang thai", key: "status", width: 18 },
    { header: "Ngay thu", key: "paidDate", width: 18 },
    { header: "Ghi chu", key: "note", width: 28 }
  ];

  report.payments.forEach((payment, index) => {
    sheet.addRow({
      index: index + 1,
      house: payment.contract.room.boardingHouse.name,
      room: payment.contract.room.name,
      tenant: payment.contract.tenant.fullName,
      phone: payment.contract.tenant.phone,
      month: payment.month,
      year: payment.year,
      amount: Number(payment.amount),
      paidAmount: Number(payment.paidAmount),
      missing: Number(payment.amount) - Number(payment.paidAmount),
      status: paymentLabel(payment.status),
      paidDate: payment.paidDate ? payment.paidDate.toISOString().slice(0, 10) : "",
      note: payment.note ?? ""
    });
  });

  sheet.getRow(1).font = { bold: true };
  const buffer = await workbook.xlsx.writeBuffer();
  const filename = `doanh-thu-thang-${String(report.month).padStart(2, "0")}-${report.year}.xlsx`;

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`
    }
  });
}
