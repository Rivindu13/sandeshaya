export interface CategoryDefinition {
  slug: string;
  name: string;
  nameSinhala: string;
  description: string;
  sortOrder: number;
}

export const CATEGORIES: CategoryDefinition[] = [
  {
    slug: "politics",
    name: "Politics",
    nameSinhala: "දේශපාලන",
    description: "National politics, parliamentary debates, and policy decisions",
    sortOrder: 1,
  },
  {
    slug: "economy",
    name: "Economy",
    nameSinhala: "ආර්ථික",
    description: "Markets, business, central bank updates, and trade analysis",
    sortOrder: 2,
  },
  {
    slug: "sports",
    name: "Sports",
    nameSinhala: "ක්‍රීඩා",
    description: "Cricket, local tournaments, international competitions, and athletics",
    sortOrder: 3,
  },
  {
    slug: "technology",
    name: "Technology",
    nameSinhala: "තාක්ෂණික",
    description: "Tech innovations, digital Sri Lanka, cybersecurity, and science",
    sortOrder: 4,
  },
  {
    slug: "world",
    name: "World",
    nameSinhala: "විදේශ",
    description: "Global affairs, international diplomatic relations, and world news",
    sortOrder: 5,
  },
  {
    slug: "entertainment",
    name: "Entertainment",
    nameSinhala: "කලාව සහ සංස්කෘතිය",
    description: "Arts, culture, cinema, literature, and social life",
    sortOrder: 6,
  },
  {
    slug: "editorial",
    name: "Editorial",
    nameSinhala: "විශේෂාංග",
    description: "Special investigative reporting, in-depth columns, and opinions",
    sortOrder: 7,
  },
];

export const CATEGORY_MAP = new Map(
  CATEGORIES.map((category) => [category.slug, category])
);
