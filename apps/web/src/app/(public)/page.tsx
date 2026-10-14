import { HomepageView } from "@/features/articles/views/HomepageView";
import { buildMetadata } from "@/lib/metadata";

export const metadata = buildMetadata({
  title: "මුල් පිටුව | සන්දේශය (Sandeshaya) Digital News",
  description:
    "ශ්‍රී ලංකාවේ ප්‍රමුඛතම ඩිජිටල් පුවත් සේවය — උණුසුම් පුවත්, දේශපාලන, ආර්ථික, ක්‍රීඩා සහ කාලීන විග්‍රහයන්.",
  canonicalPath: "/",
});

export default function HomePage() {
  return <HomepageView />;
}
