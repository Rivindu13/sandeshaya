import { Suspense } from "react";
import { ActivityLogView, AREAS } from "@/features/users/views/ActivityLogView";
import { AccessGate } from "@/features/users/components/AccessGate";
import { Skeleton } from "@/components/ui";

interface ActivityPageProps {
  searchParams: Promise<{ area?: string; before?: string }>;
}

async function ActivityContent({ searchParams }: ActivityPageProps) {
  const { area, before } = await searchParams;
  const known = AREAS.some((a) => a.id === area) ? (area as string) : "";
  const validBefore = before && !Number.isNaN(Date.parse(before)) ? before : undefined;
  return (
    <AccessGate require="admin">
      <ActivityLogView area={known} before={validBefore} />
    </AccessGate>
  );
}

export default function AdminActivityPage(props: ActivityPageProps) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <ActivityContent {...props} />
    </Suspense>
  );
}
