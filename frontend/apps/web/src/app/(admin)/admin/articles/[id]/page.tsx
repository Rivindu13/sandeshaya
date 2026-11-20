import { Suspense } from "react";
import { ArticleEditorView } from "@/features/cms/views/ArticleEditorView";
import { Skeleton } from "@/components/ui";
import { AccessGate } from "@/features/users/components/AccessGate";
import { EDITOR_PERMISSIONS } from "@/constants/permissions";

interface AdminArticleEditorPageProps {
  params: Promise<{ id: string }>;
}

async function ArticleEditorContent({ params }: AdminArticleEditorPageProps) {
  const { id } = await params;
  return (
    <AccessGate require={EDITOR_PERMISSIONS.ARTICLES_WRITE}>
      <ArticleEditorView id={id} />
    </AccessGate>
  );
}

export default function AdminArticleEditorPage(props: AdminArticleEditorPageProps) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <ArticleEditorContent {...props} />
    </Suspense>
  );
}
