import React from "react";
import Link from "next/link";
import { CATEGORIES } from "@/constants/categories";
import { PUBLIC_ROUTES, ADMIN_ROUTES } from "@/constants/routes";

export const Footer: React.FC = () => {
  const currentYear = 2026;

  return (
    <footer
      aria-label="අඩවි පාදකය (Site Footer)"
      className="mt-auto border-t border-border bg-card"
      data-theme="dark"
    >
      <div className="mx-auto px-4 py-12 sm:px-6 md:px-[2cm]">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4 lg:grid-cols-5">
          {/* Brand info */}
          <div className="md:col-span-2 space-y-4">
            <Link
              href={PUBLIC_ROUTES.HOME}
              className="inline-flex flex-col focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-xs"
            >
              <span className="text-2xl font-black text-primary tracking-tight">
                සන්දේශය
              </span>
              <span className="text-xs font-bold tracking-[0.2em] text-foreground">
                SANDESHAYA DIGITAL NEWS
              </span>
            </Link>
            <p className="text-sm text-muted-foreground max-w-md leading-relaxed">
              ශ්‍රී ලංකාවේ ප්‍රමුඛතම ඩිජිටල් මාධ්‍ය වේදිකාව. ජාතික හා ජාත්‍යන්තර
              ප්‍රවෘත්ති, කාලීන විශ්ලේෂණ සහ විමර්ශනාත්මක වාර්තාකරණය.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1 rounded-sm bg-muted px-2 py-0.5 font-medium">
                🛡️ Verified Journalism
              </span>
              <span className="inline-flex items-center gap-1 rounded-sm bg-muted px-2 py-0.5 font-medium">
                🔒 Watermarked Media
              </span>
              <span className="inline-flex items-center gap-1 rounded-sm bg-muted px-2 py-0.5 font-medium">
                ⚖️ Code of Ethics
              </span>
            </div>
          </div>

          {/* Categories Column */}
          <div className="lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground mb-4">
              ප්‍රවෘත්ති අංශ (News Categories)
            </h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              {CATEGORIES.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    href={PUBLIC_ROUTES.CATEGORY(cat.slug)}
                    className="text-muted-foreground hover:text-foreground transition-colors inline-flex items-center gap-1.5"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-primary/60"
                      aria-hidden="true"
                    />
                    <span>{cat.nameSinhala}</span>
                    <span className="text-xs text-muted-foreground/80 font-normal">
                      ({cat.name})
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Corporate & Legal Column */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-foreground mb-4">
              ආයතනික (Corporate)
            </h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/about" className="hover:text-foreground transition-colors">
                  අප ගැන (About Us)
                </Link>
              </li>
              <li>
                <Link
                  href="/editorial-policy"
                  className="hover:text-foreground transition-colors"
                >
                  මාධ්‍ය ප්‍රතිපත්තිය (Editorial Policy)
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="hover:text-foreground transition-colors"
                >
                  පෞද්ගලිකත්ව ප්‍රතිපත්තිය (Privacy)
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-foreground transition-colors">
                  සම්බන්ධ වන්න (Contact)
                </Link>
              </li>
              <li className="pt-2 border-t border-border">
                <Link
                  href={ADMIN_ROUTES.LOGIN}
                  className="font-medium text-primary hover:text-primary/80 transition-colors inline-flex items-center gap-1"
                >
                  <span>කර්තෘ මණ්ඩලය</span>
                  <span className="text-xs text-muted-foreground font-normal">
                    (Staff CMS)
                  </span>
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 border-t border-border pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground gap-4">
          <p>© {currentYear} Sandeshaya Digital News Platform. All rights reserved.</p>
          <p className="text-center sm:text-right">
            Designed and engineered for national digital journalism credibility & public
            trust.
          </p>
        </div>
      </div>
    </footer>
  );
};
