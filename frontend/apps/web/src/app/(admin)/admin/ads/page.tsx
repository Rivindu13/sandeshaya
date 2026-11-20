import { Suspense } from "react";
import { AdManagerView } from "@/features/cms/views/AdManagerView";
import { AccessGate } from "@/features/users/components/AccessGate";
import { EDITOR_PERMISSIONS } from "@/constants/permissions";
import { Skeleton } from "@/components/ui";

export default function AdminAdsPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <AccessGate require={EDITOR_PERMISSIONS.ADS_MANAGE}>
        <AdManagerView />
      </AccessGate>
    </Suspense>
  );
}
