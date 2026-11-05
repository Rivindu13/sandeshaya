import { Suspense } from "react";
import { ArticleEditorView } from "@/features/cms/views/ArticleEditorView";
import { Skeleton } from "@/components/ui";

interface AdminArticleEditorPageProps {
  params: Promise<{ id: string }>;
}

async function ArticleEditorContent({ params }: AdminArticleEditorPageProps) {
  const { id } = await params;
  return <ArticleEditorView id={id} />;
}

export default function AdminArticleEditorPage(props: AdminArticleEditorPageProps) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <ArticleEditorContent {...props} />
    </Suspense>
  );
}
