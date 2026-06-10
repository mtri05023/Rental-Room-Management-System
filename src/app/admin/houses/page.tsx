import { AdminCrudContent } from "@/components/admin/AdminCrudContent";

export default function AdminHousesPage() {
  return (
    <AdminCrudContent
      config={{
        title: "Nhà trọ",
        endpoint: "/api/admin/houses",
        fields: [
          { name: "name", label: "Tên nhà trọ" },
          { name: "slug", label: "Slug" },
          { name: "address", label: "Địa chỉ" },
          { name: "area", label: "Khu vực" },
          { name: "thumbnail", label: "URL ảnh đại diện" },
          { name: "description", label: "Mô tả", type: "textarea" },
          { name: "isActive", label: "Đang hoạt động", type: "checkbox" }
        ],
        columns: [
          { key: "name", label: "Tên" },
          { key: "area", label: "Khu vực" },
          { key: "address", label: "Địa chỉ" },
          { key: "_count.rooms", label: "Số phòng" },
          { key: "isActive", label: "Hoạt động" }
        ]
      }}
    />
  );
}
