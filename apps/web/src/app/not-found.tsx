import Link from "next/link";
import { PUBLIC_ROUTES } from "@/constants/routes";

export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
      <span className="text-6xl font-black text-primary">404</span>
      <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold text-foreground">
        පිටුව හමු නොවීය (Page Not Found)
      </h1>
      <p className="mt-2 text-sm text-muted-foreground max-w-md">
        ඔබ සොයන ප්‍රවෘත්තිය හෝ පිටුව ඉවත් කර හෝ වෙනත් ලිපිනයකට මාරු කර ඇත.
      </p>
      <Link
        href={PUBLIC_ROUTES.HOME}
        className="mt-6 inline-flex items-center px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors"
      >
        මුල් පිටුවට යන්න (Return Home)
      </Link>
    </div>
  );
}
