import { Suspense } from "react";
import { UserManagementView } from "@/features/users/views/UserManagementView";
import { AccessGate } from "@/features/users/components/AccessGate";
import { Skeleton } from "@/components/ui";

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <AccessGate require="admin">
        <UserManagementView />
      </AccessGate>
    </Suspense>
  );
}
