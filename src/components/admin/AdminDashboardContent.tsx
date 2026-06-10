"use client";

import { useEffect, useMemo, useState } from "react";
import { formatMoney, getStatusLabel } from "@/lib/utils";

type Room = {
  id: string;
  name: string;
  price: string | number;
  area: number;
  capacity: number;
  status: string;
  boardingHouse?: {
    name: string;
    area?: string | null;
    address?: string | null;
  } | null;
};

type House = {
  id: string;
  name: string;
  area?: string | null;
  address: string;
  isActive: boolean;
  _count?: { rooms: number };
};

type Booking = {
  id: string;
  customerName: string;
  phone: string;
  desiredDate: string;
  status: string;
  room?: Room | null;
};

type Contract = {
  id: string;
  monthlyRent: string | number;
  deposit: string | number;
  status: string;
  tenant?: { fullName: string; phone: string } | null;
  room?: Room | null;
};

type Payment = {
  id: string;
  month: number;
  year: number;
  amount: string | number;
  paidAmount: string | number;
  status: string;
  paidDate?: string | null;
  note?: string | null;
  contract?: Contract | null;
};

type DashboardData = {
  month: number;
  year: number;
  stats: Record<string, number>;
  details: {
    houses: House[];
    rooms: Room[];
    availableRooms: Room[];
    rentedRooms: Room[];
    maintenanceRooms: Room[];
    newBookingRequests: Booking[];
    activeContracts: Contract[];
    payments: Payment[];
    paidPayments: Payment[];
    unpaidPayments: Payment[];
    deposits: Contract[];
  };
};

type ApiResponse<T> = {
  success: boolean;
  data?: T;
  message?: string;
};

type RevenueByHouse = {
  houseName: string;
  expected: number;
  paid: number;
  unpaid: number;
  paymentCount: number;
  paidCount: number;
  partialCount: number;
  unpaidCount: number;
};

const cards = [
  { key: "totalHouses", label: "Tổng số nhà trọ", detailKey: "houses", type: "count", tone: "slate" },
  { key: "totalRooms", label: "Tổng số phòng", detailKey: "rooms", type: "count", tone: "sky" },
  { key: "availableRooms", label: "Phòng còn trống", detailKey: "availableRooms", type: "count", tone: "emerald" },
  { key: "rentedRooms", label: "Phòng đã thuê", detailKey: "rentedRooms", type: "count", tone: "indigo" },
  { key: "maintenanceRooms", label: "Phòng bảo trì", detailKey: "maintenanceRooms", type: "count", tone: "amber" },
  { key: "newBookingRequests", label: "Yêu cầu mới", detailKey: "newBookingRequests", type: "count", tone: "rose" },
  { key: "expectedRevenue", label: "Doanh thu tháng", detailKey: "payments", type: "money", tone: "cyan" },
  { key: "paidRevenue", label: "Đã thu tháng", detailKey: "paidPayments", type: "money", tone: "emerald" },
  { key: "unpaidRevenue", label: "Chưa thu tháng", detailKey: "unpaidPayments", type: "money", tone: "orange" },
  { key: "totalDeposit", label: "Tiền cọc hệ thống", detailKey: "deposits", type: "money", tone: "violet" },
  { key: "activeContracts", label: "Hợp đồng đang thuê", detailKey: "activeContracts", type: "count", tone: "slate" }
] as const;

type DetailKey = (typeof cards)[number]["detailKey"];
type CardTone = (typeof cards)[number]["tone"];

const cardToneClasses: Record<CardTone, { idle: string; active: string; dot: string }> = {
  amber: {
    idle: "border-amber-100 bg-amber-50/70 text-amber-950 hover:border-amber-300 hover:bg-amber-50",
    active: "border-amber-500 bg-amber-500 text-white shadow-amber-100",
    dot: "bg-amber-500"
  },
  cyan: {
    idle: "border-cyan-100 bg-cyan-50/70 text-cyan-950 hover:border-cyan-300 hover:bg-cyan-50",
    active: "border-cyan-600 bg-cyan-600 text-white shadow-cyan-100",
    dot: "bg-cyan-600"
  },
  emerald: {
    idle: "border-emerald-100 bg-emerald-50/70 text-emerald-950 hover:border-emerald-300 hover:bg-emerald-50",
    active: "border-emerald-600 bg-emerald-600 text-white shadow-emerald-100",
    dot: "bg-emerald-600"
  },
  indigo: {
    idle: "border-indigo-100 bg-indigo-50/70 text-indigo-950 hover:border-indigo-300 hover:bg-indigo-50",
    active: "border-indigo-600 bg-indigo-600 text-white shadow-indigo-100",
    dot: "bg-indigo-600"
  },
  orange: {
    idle: "border-orange-100 bg-orange-50/70 text-orange-950 hover:border-orange-300 hover:bg-orange-50",
    active: "border-orange-500 bg-orange-500 text-white shadow-orange-100",
    dot: "bg-orange-500"
  },
  rose: {
    idle: "border-rose-100 bg-rose-50/70 text-rose-950 hover:border-rose-300 hover:bg-rose-50",
    active: "border-rose-500 bg-rose-500 text-white shadow-rose-100",
    dot: "bg-rose-500"
  },
  sky: {
    idle: "border-sky-100 bg-sky-50/70 text-sky-950 hover:border-sky-300 hover:bg-sky-50",
    active: "border-sky-600 bg-sky-600 text-white shadow-sky-100",
    dot: "bg-sky-600"
  },
  slate: {
    idle: "border-slate-200 bg-white text-slate-950 hover:border-slate-400 hover:bg-slate-50",
    active: "border-slate-950 bg-slate-950 text-white shadow-slate-200",
    dot: "bg-slate-950"
  },
  violet: {
    idle: "border-violet-100 bg-violet-50/70 text-violet-950 hover:border-violet-300 hover:bg-violet-50",
    active: "border-violet-600 bg-violet-600 text-white shadow-violet-100",
    dot: "bg-violet-600"
  }
};

export function AdminDashboardContent() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [selectedKey, setSelectedKey] = useState<DetailKey>("availableRooms");
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/dashboard")
      .then((response) => response.json())
      .then((result: ApiResponse<DashboardData>) => (result.success && result.data ? setData(result.data) : setError(result.message || "Không tải được dashboard.")))
      .catch(() => setError("Không tải được dashboard."));
  }, []);

  const selectedCard = useMemo(() => cards.find((card) => card.detailKey === selectedKey) ?? cards[0], [selectedKey]);
  const revenueByHouse = useMemo(() => (data ? buildRevenueByHouse(data.details.payments) : []), [data]);

  if (error) return <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>;
  if (!data) return <p className="text-sm text-slate-600">Đang tải dữ liệu...</p>;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-gradient-to-r from-slate-950 via-slate-900 to-cyan-900 p-6 text-white shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-medium text-cyan-100">Quản lý nhà trọ</p>
            <h2 className="mt-2 text-3xl font-bold">Dashboard vận hành</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-200">
              Theo dõi phòng, hợp đồng, doanh thu tháng và tiền cọc toàn hệ thống trong cùng một màn hình.
            </p>
          </div>
          <div className="rounded-lg border border-white/15 bg-white/10 px-4 py-3 text-sm backdrop-blur">
            <p className="text-slate-200">Kỳ doanh thu</p>
            <p className="mt-1 text-xl font-semibold">{data.month}/{data.year}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-6">
        {cards.map((card) => {
          const active = selectedKey === card.detailKey;
          const value = data.stats[card.key] || 0;
          const tone = cardToneClasses[card.tone];
          return (
            <button
              key={card.key}
              type="button"
              className={`min-h-[132px] rounded-xl border p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
                active ? tone.active : tone.idle
              }`}
              onClick={() => setSelectedKey(card.detailKey)}
            >
              <span className={`block h-1.5 w-10 rounded-full ${active ? "bg-white/80" : tone.dot}`} />
              <p className={active ? "mt-4 text-sm text-white/80" : "mt-4 text-sm text-slate-600"}>{card.label}</p>
              <p className="mt-2 break-words text-2xl font-bold tracking-normal">
                {card.type === "money" ? formatMoney(value) : value}
              </p>
            </button>
          );
        })}
      </div>

      <RevenueDiagram
        month={data.month}
        year={data.year}
        expectedRevenue={data.stats.expectedRevenue || 0}
        paidRevenue={data.stats.paidRevenue || 0}
        unpaidRevenue={data.stats.unpaidRevenue || 0}
        totalDeposit={data.stats.totalDeposit || 0}
        rows={revenueByHouse}
      />

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 bg-slate-50/80 p-5">
          <h3 className="text-lg font-bold text-slate-950">{selectedCard.label}</h3>
          <p className="mt-1 text-sm text-slate-600">
            {selectedKey.includes("Payments") || selectedKey === "payments"
              ? `Dữ liệu doanh thu tháng ${data.month}/${data.year}`
              : "Danh sách chi tiết theo thống kê đang chọn"}
          </p>
        </div>
        <DetailTable data={data} selectedKey={selectedKey} />
      </section>
    </div>
  );
}

function buildRevenueByHouse(payments: Payment[]): RevenueByHouse[] {
  const groups = new Map<string, RevenueByHouse>();

  payments.forEach((payment) => {
    const houseName = payment.contract?.room?.boardingHouse?.name || "Chưa xác định";
    const amount = Number(payment.amount) || 0;
    const paid = Number(payment.paidAmount) || 0;
    const current = groups.get(houseName) ?? {
      houseName,
      expected: 0,
      paid: 0,
      unpaid: 0,
      paymentCount: 0,
      paidCount: 0,
      partialCount: 0,
      unpaidCount: 0
    };

    current.expected += amount;
    current.paid += paid;
    current.unpaid += Math.max(amount - paid, 0);
    current.paymentCount += 1;

    if (payment.status === "PAID") current.paidCount += 1;
    else if (payment.status === "PARTIAL") current.partialCount += 1;
    else current.unpaidCount += 1;

    groups.set(houseName, current);
  });

  return Array.from(groups.values()).sort((a, b) => b.expected - a.expected);
}

function getPercent(value: number, total: number) {
  if (total <= 0) return 0;
  return Math.min(100, Math.max(0, (value / total) * 100));
}

function RevenueDiagram({
  month,
  year,
  expectedRevenue,
  paidRevenue,
  unpaidRevenue,
  totalDeposit,
  rows
}: {
  month: number;
  year: number;
  expectedRevenue: number;
  paidRevenue: number;
  unpaidRevenue: number;
  totalDeposit: number;
  rows: RevenueByHouse[];
}) {
  const paidPercent = getPercent(paidRevenue, expectedRevenue);
  const unpaidPercent = getPercent(unpaidRevenue, expectedRevenue);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-950">Sơ đồ doanh thu tháng {month}/{year}</h3>
          <p className="mt-1 text-sm text-slate-600">
            Phân tách đã thu, chưa thu và tỷ trọng doanh thu theo từng nhà trọ.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4 md:text-right">
          <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
            <p className="text-slate-500">Phải thu</p>
            <p className="font-semibold text-slate-950">{formatMoney(expectedRevenue)}</p>
          </div>
          <div className="rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2">
            <p className="text-emerald-700">Đã thu</p>
            <p className="font-semibold text-emerald-700">{formatMoney(paidRevenue)}</p>
          </div>
          <div className="rounded-lg border border-amber-100 bg-amber-50 px-3 py-2">
            <p className="text-amber-700">Chưa thu</p>
            <p className="font-semibold text-amber-700">{formatMoney(unpaidRevenue)}</p>
          </div>
          <div className="rounded-lg border border-violet-100 bg-violet-50 px-3 py-2">
            <p className="text-violet-700">Tiền cọc</p>
            <p className="font-semibold text-violet-700">{formatMoney(totalDeposit)}</p>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <div className="flex h-5 overflow-hidden rounded-full bg-slate-100 ring-1 ring-inset ring-slate-200">
          <div className="bg-emerald-500" style={{ width: `${paidPercent}%` }} />
          <div className="bg-amber-400" style={{ width: `${unpaidPercent}%` }} />
        </div>
        <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-600">
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Đã thu {paidPercent.toFixed(1)}%
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            Chưa thu {unpaidPercent.toFixed(1)}%
          </span>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {rows.length ? rows.map((row) => {
          const rowPercent = getPercent(row.expected, expectedRevenue);
          const rowPaidPercent = getPercent(row.paid, row.expected);
          const rowUnpaidPercent = getPercent(row.unpaid, row.expected);

          return (
            <div key={row.houseName} className="rounded-lg border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:bg-slate-50/60">
              <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="font-semibold text-slate-950">{row.houseName}</p>
                  <p className="text-xs text-slate-500">
                    {row.paymentCount} khoản thu - {row.paidCount} đã thu, {row.partialCount} thu một phần, {row.unpaidCount} chưa thu
                  </p>
                </div>
                <div className="text-sm md:text-right">
                  <p className="font-semibold text-slate-950">{formatMoney(row.expected)}</p>
                  <p className="text-xs text-slate-500">{rowPercent.toFixed(1)}% tổng doanh thu</p>
                </div>
              </div>
              <div className="mt-3 flex h-3.5 overflow-hidden rounded-full bg-slate-100 ring-1 ring-inset ring-slate-200">
                <div className="bg-emerald-500" style={{ width: `${rowPaidPercent}%` }} />
                <div className="bg-amber-400" style={{ width: `${rowUnpaidPercent}%` }} />
              </div>
              <div className="mt-2 grid gap-2 text-xs text-slate-600 sm:grid-cols-2">
                <span>Đã thu: <strong className="text-emerald-700">{formatMoney(row.paid)}</strong></span>
                <span>Còn thiếu: <strong className="text-amber-700">{formatMoney(row.unpaid)}</strong></span>
              </div>
            </div>
          );
        }) : (
          <div className="rounded-md border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
            Chưa có dữ liệu doanh thu trong tháng này.
          </div>
        )}
      </div>
    </section>
  );
}

function DetailTable({ data, selectedKey }: { data: DashboardData; selectedKey: DetailKey }) {
  if (selectedKey === "houses") return <HouseTable rows={data.details.houses} />;
  if (selectedKey === "newBookingRequests") return <BookingTable rows={data.details.newBookingRequests} />;
  if (selectedKey === "activeContracts") return <ContractTable rows={data.details.activeContracts} />;
  if (selectedKey === "deposits") return <ContractTable rows={data.details.deposits} />;
  if (selectedKey === "payments") return <PaymentTable rows={data.details.payments} />;
  if (selectedKey === "paidPayments") return <PaymentTable rows={data.details.paidPayments} />;
  if (selectedKey === "unpaidPayments") return <PaymentTable rows={data.details.unpaidPayments} />;
  return <RoomTable rows={data.details[selectedKey] as Room[]} />;
}

function EmptyState({ colSpan }: { colSpan: number }) {
  return (
    <tr>
      <td className="px-4 py-6 text-center text-sm text-slate-500" colSpan={colSpan}>
        Chưa có dữ liệu.
      </td>
    </tr>
  );
}

function HouseTable({ rows }: { rows: House[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] text-left text-sm">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-3">Nhà trọ</th>
            <th className="px-4 py-3">Khu vực</th>
            <th className="px-4 py-3">Địa chỉ</th>
            <th className="px-4 py-3">Số phòng</th>
            <th className="px-4 py-3">Trạng thái</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.length ? rows.map((house) => (
            <tr key={house.id}>
              <td className="px-4 py-3 font-medium">{house.name}</td>
              <td className="px-4 py-3">{house.area || "-"}</td>
              <td className="px-4 py-3">{house.address}</td>
              <td className="px-4 py-3">{house._count?.rooms ?? 0}</td>
              <td className="px-4 py-3">{house.isActive ? "Đang hoạt động" : "Tạm tắt"}</td>
            </tr>
          )) : <EmptyState colSpan={5} />}
        </tbody>
      </table>
    </div>
  );
}

function RoomTable({ rows }: { rows: Room[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] text-left text-sm">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-3">Phòng</th>
            <th className="px-4 py-3">Nhà trọ</th>
            <th className="px-4 py-3">Khu vực</th>
            <th className="px-4 py-3">Giá thuê</th>
            <th className="px-4 py-3">Diện tích</th>
            <th className="px-4 py-3">Sức chứa</th>
            <th className="px-4 py-3">Trạng thái</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.length ? rows.map((room) => (
            <tr key={room.id}>
              <td className="px-4 py-3 font-medium">{room.name}</td>
              <td className="px-4 py-3">{room.boardingHouse?.name || "-"}</td>
              <td className="px-4 py-3">{room.boardingHouse?.area || "-"}</td>
              <td className="px-4 py-3">{formatMoney(room.price)}</td>
              <td className="px-4 py-3">{room.area} m2</td>
              <td className="px-4 py-3">{room.capacity} người</td>
              <td className="px-4 py-3">{getStatusLabel(room.status)}</td>
            </tr>
          )) : <EmptyState colSpan={7} />}
        </tbody>
      </table>
    </div>
  );
}

function BookingTable({ rows }: { rows: Booking[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[860px] text-left text-sm">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-3">Khách</th>
            <th className="px-4 py-3">Số điện thoại</th>
            <th className="px-4 py-3">Phòng</th>
            <th className="px-4 py-3">Nhà trọ</th>
            <th className="px-4 py-3">Ngày xem</th>
            <th className="px-4 py-3">Trạng thái</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.length ? rows.map((booking) => (
            <tr key={booking.id}>
              <td className="px-4 py-3 font-medium">{booking.customerName}</td>
              <td className="px-4 py-3">{booking.phone}</td>
              <td className="px-4 py-3">{booking.room?.name || "-"}</td>
              <td className="px-4 py-3">{booking.room?.boardingHouse?.name || "-"}</td>
              <td className="px-4 py-3">{booking.desiredDate.slice(0, 10)}</td>
              <td className="px-4 py-3">{getStatusLabel(booking.status)}</td>
            </tr>
          )) : <EmptyState colSpan={6} />}
        </tbody>
      </table>
    </div>
  );
}

function ContractTable({ rows }: { rows: Contract[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] text-left text-sm">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-3">Khách thuê</th>
            <th className="px-4 py-3">Số điện thoại</th>
            <th className="px-4 py-3">Phòng</th>
            <th className="px-4 py-3">Nhà trọ</th>
            <th className="px-4 py-3">Tiền thuê</th>
            <th className="px-4 py-3">Tiền cọc</th>
            <th className="px-4 py-3">Trạng thái</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.length ? rows.map((contract) => (
            <tr key={contract.id}>
              <td className="px-4 py-3 font-medium">{contract.tenant?.fullName || "-"}</td>
              <td className="px-4 py-3">{contract.tenant?.phone || "-"}</td>
              <td className="px-4 py-3">{contract.room?.name || "-"}</td>
              <td className="px-4 py-3">{contract.room?.boardingHouse?.name || "-"}</td>
              <td className="px-4 py-3">{formatMoney(contract.monthlyRent)}</td>
              <td className="px-4 py-3">{formatMoney(contract.deposit)}</td>
              <td className="px-4 py-3">{getStatusLabel(contract.status)}</td>
            </tr>
          )) : <EmptyState colSpan={7} />}
        </tbody>
      </table>
    </div>
  );
}

function PaymentTable({ rows }: { rows: Payment[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1120px] text-left text-sm">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-3">Nhà trọ</th>
            <th className="px-4 py-3">Phòng</th>
            <th className="px-4 py-3">Khách thuê</th>
            <th className="px-4 py-3">Số điện thoại</th>
            <th className="px-4 py-3">Tháng/Năm</th>
            <th className="px-4 py-3">Phải thu</th>
            <th className="px-4 py-3">Đã thu</th>
            <th className="px-4 py-3">Còn thiếu</th>
            <th className="px-4 py-3">Trạng thái</th>
            <th className="px-4 py-3">Ngày thu</th>
            <th className="px-4 py-3">Ghi chú</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.length ? rows.map((payment) => {
            const amount = Number(payment.amount);
            const paidAmount = Number(payment.paidAmount);
            return (
              <tr key={payment.id}>
                <td className="px-4 py-3">{payment.contract?.room?.boardingHouse?.name || "-"}</td>
                <td className="px-4 py-3">{payment.contract?.room?.name || "-"}</td>
                <td className="px-4 py-3 font-medium">{payment.contract?.tenant?.fullName || "-"}</td>
                <td className="px-4 py-3">{payment.contract?.tenant?.phone || "-"}</td>
                <td className="px-4 py-3">{payment.month}/{payment.year}</td>
                <td className="px-4 py-3">{formatMoney(amount)}</td>
                <td className="px-4 py-3">{formatMoney(paidAmount)}</td>
                <td className="px-4 py-3">{formatMoney(Math.max(amount - paidAmount, 0))}</td>
                <td className="px-4 py-3">{getStatusLabel(payment.status)}</td>
                <td className="px-4 py-3">{payment.paidDate ? payment.paidDate.slice(0, 10) : "-"}</td>
                <td className="px-4 py-3">{payment.note || "-"}</td>
              </tr>
            );
          }) : <EmptyState colSpan={11} />}
        </tbody>
      </table>
    </div>
  );
}
