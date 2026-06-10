import { AdminCrudContent } from "@/components/admin/AdminCrudContent";

export default function AdminAmenitiesPage() {
  return (
    <AdminCrudContent
      config={{
        title: "Tiện ích",
        endpoint: "/api/admin/amenities",
        fields: [
          { name: "name", label: "Tên tiện ích" },
          { name: "icon", label: "Icon" }
        ],
        columns: [
          { key: "name", label: "Tên" },
          { key: "icon", label: "Icon" }
        ]
      }}
    />
  );
}
