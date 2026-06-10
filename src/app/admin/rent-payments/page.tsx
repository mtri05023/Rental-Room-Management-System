import { AdminCrudContent } from "@/components/admin/AdminCrudContent";

export default function AdminRentPaymentsPage() {
  return (
    <AdminCrudContent
      config={{
        title: "Thu tiền trọ",
        endpoint: "/api/admin/rent-payments",
        fields: [
          { name: "contractId", label: "ID hợp đồng" },
          { name: "month", label: "Tháng", type: "number" },
          { name: "year", label: "Năm", type: "number" },
          { name: "amount", label: "Tiền phải thu", type: "number" },
          { name: "paidAmount", label: "Tiền đã thu", type: "number" },
          { name: "note", label: "Ghi chú", type: "textarea" }
        ],
        columns: [
          { key: "contract.tenant.fullName", label: "Khách thuê" },
          { key: "contract.room.name", label: "Phòng" },
          { key: "month", label: "Tháng" },
          { key: "year", label: "Năm" },
          { key: "amount", label: "Phải thu" },
          { key: "paidAmount", label: "Đã thu" },
          { key: "status", label: "Trạng thái" }
        ]
      }}
    />
  );
}
