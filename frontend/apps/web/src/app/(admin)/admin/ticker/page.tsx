import { Suspense } from "react";
import { TickerManagerView } from "@/features/cms/views/TickerManagerView";
import { AccessGate } from "@/features/users/components/AccessGate";
import { EDITOR_PERMISSIONS } from "@/constants/permissions";
import { Skeleton } from "@/components/ui";

export default function AdminTickerPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <AccessGate require={EDITOR_PERMISSIONS.TICKER_MANAGE}>
        <TickerManagerView />
      </AccessGate>
    </Suspense>
  );
}
