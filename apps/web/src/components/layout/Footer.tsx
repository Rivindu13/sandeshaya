import React from "react";
import Link from "next/link";
import { CATEGORIES } from "@/constants/categories";
import { PUBLIC_ROUTES } from "@/constants/routes";

export const Footer: React.FC = () => {
  const currentYear = 2026;

  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          {/* Brand info */}
          <div className="md:col-span-2 space-y-4">
            <Link href={PUBLIC_ROUTES.HOME} className="text-2xl font-bold text-primary">
              සන්දේශය (Sandeshaya)
            </Link>
            <p className="text-sm text-muted-foreground max-w-md leading-relaxed">
              ශ්‍රී ලංකාවේ ප්‍රමුඛතම ඩිජිටල් මාධ්‍ය වේදිකාව. ජාතික හා ජාත්‍යන්තර
              ප්‍රවෘත්ති, කාලීන විශ්ලේෂණ සහ විමර්ශනාත්මක වාර්තාකරණය.
            </p>
            <div className="text-xs text-muted-foreground">
              Editorial Standards · Watermarked Media · Verified News Reporting
            </div>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground mb-4">
              ප්‍රවෘත්ති අංශ (Categories)
            </h4>
            <ul className="space-y-2 text-sm">
              {CATEGORIES.slice(0, 5).map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={PUBLIC_ROUTES.CATEGORY(cat.slug)}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {cat.nameSinhala} ({cat.name})
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links & Legal */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground mb-4">
              ආයතනික (Corporate)
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/about" className="hover:text-foreground">
                  අප ගැන (About Us)
                </Link>
              </li>
              <li>
                <Link href="/editorial-policy" className="hover:text-foreground">
                  මාධ්‍ය ප්‍රතිපත්තිය (Editorial Policy)
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-foreground">
                  පෞද්ගලිකත්ව ප්‍රතිපත්තිය (Privacy)
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-foreground">
                  සම්බන්ධ වන්න (Contact)
                </Link>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-primary font-medium">
                  කර්තෘ මණ්ඩලය (Staff CMS)
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground gap-4">
          <p>© {currentYear} Sandeshaya Digital News. All rights reserved.</p>
          <p>Designed and built for national digital journalism integrity.</p>
        </div>
      </div>
    </footer>
  );
};
