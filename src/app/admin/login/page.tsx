import { Suspense } from "react";
import { AdminLoginPageContent } from "@/components/admin/AdminLoginPageContent";

export default function AdminLoginPage() {
  return (
    <Suspense>
      <AdminLoginPageContent />
    </Suspense>
  );
}
