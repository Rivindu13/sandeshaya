import React from "react";
import { AdminLayout } from "@/components/layout/AdminLayout";

export const metadata = {
  title: "Admin CMS | සන්දේශය (Sandeshaya)",
};

export default function AdminRouteGroupShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminLayout>{children}</AdminLayout>;
}
