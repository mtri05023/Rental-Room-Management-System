import { AdminCrudContent } from "@/components/admin/AdminCrudContent";

export default function AdminRoomsPage() {
  return (
    <AdminCrudContent
      config={{
        title: "Phòng trọ",
        endpoint: "/api/admin/rooms",
        fields: [
          { name: "boardingHouseId", label: "Nhà trọ", type: "select" },
          { name: "name", label: "Tên phòng" },
          { name: "slug", label: "Slug" },
          { name: "price", label: "Giá thuê", type: "number" },
          { name: "area", label: "Diện tích", type: "number" },
          { name: "capacity", label: "Sức chứa", type: "number" },
          { name: "amenityIds", label: "Tiện ích", type: "multiselect" },
          { name: "status", label: "Trạng thái", type: "select", options: [
            { label: "Còn trống", value: "AVAILABLE" },
            { label: "Đã thuê", value: "RENTED" },
            { label: "Bảo trì", value: "MAINTENANCE" }
          ] },
          { name: "description", label: "Mô tả", type: "textarea" },
          { name: "isActive", label: "Đang hoạt động", type: "checkbox" }
        ],
        columns: [
          { key: "name", label: "Phòng" },
          { key: "boardingHouse.name", label: "Nhà trọ" },
          { key: "price", label: "Giá" },
          { key: "area", label: "m2" },
          { key: "capacity", label: "Sức chứa" },
          { key: "status", label: "Trạng thái" }
        ]
      }}
    />
  );
}
