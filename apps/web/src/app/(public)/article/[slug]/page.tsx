import { Suspense } from "react";
import type { Metadata } from "next";
import { ArticleView } from "@/features/articles/views/ArticleView";
import { getArticleBySlug } from "@/features/articles/queries/articleQueries";
import { buildMetadata } from "@/lib/metadata";
import { Skeleton } from "@/components/ui";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return {
      title: "ප්‍රවෘත්තිය හමු නොවීය",
    };
  }

  return buildMetadata({
    title: article.title,
    description: article.summary,
    canonicalPath: `/article/${slug}`,
    publishedTime: article.publishedAt,
    authors: [article.author.name],
    section: article.category.name,
  });
}

async function ArticleContent({ params }: ArticlePageProps) {
  const { slug } = await params;
  return <ArticleView slug={slug} />;
}

export default function ArticlePage(props: ArticlePageProps) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <ArticleContent {...props} />
    </Suspense>
  );
}
