import { Suspense } from "react";
import { ProfileView } from "@/features/users/views/ProfileView";
import { Skeleton } from "@/components/ui";

export default function AdminProfilePage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <ProfileView />
    </Suspense>
  );
}
