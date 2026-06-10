import { AdminCrudContent } from "@/components/admin/AdminCrudContent";

export default function AdminContractsPage() {
  return (
    <AdminCrudContent
      config={{
        title: "Hợp đồng",
        endpoint: "/api/admin/contracts",
        fields: [
          { name: "roomId", label: "ID phòng" },
          { name: "tenantId", label: "ID khách thuê" },
          { name: "startDate", label: "Ngày bắt đầu", type: "date" },
          { name: "endDate", label: "Ngày kết thúc", type: "date" },
          { name: "monthlyRent", label: "Tiền thuê tháng", type: "number" },
          { name: "deposit", label: "Tiền cọc", type: "number" },
          { name: "status", label: "Trạng thái", type: "select", options: [
            { label: "Đang thuê", value: "ACTIVE" },
            { label: "Đã kết thúc", value: "ENDED" },
            { label: "Đã hủy", value: "CANCELLED" }
          ] },
          { name: "note", label: "Ghi chú", type: "textarea" }
        ],
        columns: [
          { key: "tenant.fullName", label: "Khách thuê" },
          { key: "room.name", label: "Phòng" },
          { key: "room.boardingHouse.name", label: "Nhà trọ" },
          { key: "monthlyRent", label: "Tiền thuê" },
          { key: "status", label: "Trạng thái" }
        ]
      }}
    />
  );
}
