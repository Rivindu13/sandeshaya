import { Suspense } from "react";
import { CommentModerationView, type ModerationTab } from "@/features/engagement/views/CommentModerationView";
import { AccessGate } from "@/features/users/components/AccessGate";
import { EDITOR_PERMISSIONS } from "@/constants/permissions";
import { Skeleton } from "@/components/ui";

interface CommentsPageProps {
  searchParams: Promise<{ status?: string }>;
}

async function CommentsContent({ searchParams }: CommentsPageProps) {
  const { status } = await searchParams;
  const tab: ModerationTab = status === "approved" || status === "rejected" ? status : "pending";
  return (
    <AccessGate require={EDITOR_PERMISSIONS.COMMENTS_MODERATE}>
      <CommentModerationView tab={tab} />
    </AccessGate>
  );
}

export default function AdminCommentsPage(props: CommentsPageProps) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <CommentsContent {...props} />
    </Suspense>
  );
}
