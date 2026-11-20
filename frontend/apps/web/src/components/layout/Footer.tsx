import React from "react";
import Link from "next/link";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { SocialIcons } from "./SocialIcons";

export const Footer: React.FC = () => {
  const currentYear = 2026;

  return (
    <footer
      aria-label="අඩවි පාදකය (Site Footer)"
      // Exactly 6cm tall from tablet width up; on phones the columns stack, so it grows to fit.
      className="mt-auto border-t border-border bg-black md:h-[6cm] md:overflow-hidden"
      data-theme="dark"
    >
      <div className="mx-auto px-4 py-8 sm:px-6 md:h-full md:flex md:flex-col md:justify-center md:py-2 md:px-[2cm]">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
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
          </div>

          {/* Site links (vertical) and social media icons (horizontal) */}
          <div className="space-y-5">
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link href="/about" className="hover:text-foreground transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-foreground transition-colors">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/advertise" className="hover:text-foreground transition-colors">
                  Advertise with Us
                </Link>
              </li>
            </ul>
            <SocialIcons />
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-6 pt-4 md:mt-3 md:pt-2 border-t border-border flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground gap-4">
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
