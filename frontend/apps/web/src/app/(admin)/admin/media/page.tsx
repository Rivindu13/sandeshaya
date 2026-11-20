import { Suspense } from "react";
import { MediaLibraryView } from "@/features/media/views/MediaLibraryView";
import { AccessGate } from "@/features/users/components/AccessGate";
import { EDITOR_PERMISSIONS } from "@/constants/permissions";
import { Skeleton } from "@/components/ui";

export default function AdminMediaPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <AccessGate require={EDITOR_PERMISSIONS.MEDIA_UPLOAD}>
        <MediaLibraryView />
      </AccessGate>
    </Suspense>
  );
}
