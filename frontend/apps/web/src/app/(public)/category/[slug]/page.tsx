import { Suspense } from "react";
import type { Metadata } from "next";
import { CategoryView } from "@/features/articles/views/CategoryView";
import { CATEGORY_MAP } from "@/constants/categories";
import { buildMetadata } from "@/lib/metadata";
import { Skeleton } from "@/components/ui";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = CATEGORY_MAP.get(slug);

  if (!category) {
    return {
      title: "ප්‍රවෘත්ති අංශය (Category Not Found)",
    };
  }

  return buildMetadata({
    title: `${category.nameSinhala} (${category.name}) පුවත්`,
    description: category.description,
    canonicalPath: `/category/${slug}`,
  });
}

async function CategoryContent({ params }: CategoryPageProps) {
  const { slug } = await params;
  return <CategoryView slug={slug} />;
}

export default function CategoryPage(props: CategoryPageProps) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <CategoryContent {...props} />
    </Suspense>
  );
}
