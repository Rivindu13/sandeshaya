import React from "react";
import { ResponsiveImage } from "@/features/media/components/ResponsiveImage";

export interface ArticleImageGraphicProps {
  categorySlug: string;
  title: string;
  imageUrl?: string | null;
  aspectRatio?: "16:9" | "4:3" | "wide";
  className?: string;
  isHero?: boolean;
  /** Show the category label and photo-credit/verified overlays. Defaults to true. */
  showLabels?: boolean;
  /** Small thumbnail: just the background and a small centre icon, no text. */
  compact?: boolean;
  /** Load this image first (the big photo at the top of a page). */
  priority?: boolean;
}

export const ArticleImageGraphic: React.FC<ArticleImageGraphicProps> = ({
  categorySlug,
  title,
  imageUrl,
  aspectRatio = "16:9",
  className = "",
  isHero = false,
  showLabels = true,
  compact = false,
  priority = false,
}) => {
  if (imageUrl) {
    return (
      <div className={`relative overflow-hidden w-full h-full ${className}`}>
        <ResponsiveImage
          src={imageUrl}
          alt={title}
          width={isHero ? 1600 : 800}
          height={isHero ? 1000 : 500}
          priority={priority}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {showLabels && !compact && (
          <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-white/90 backdrop-blur-xs">
            <span>© සන්දේශය</span>
            <span className="text-white/50">•</span>
            <span>Verified Media</span>
          </div>
        )}
      </div>
    );
  }

  // Theme styling based on category
  const categoryThemes: Record<
    string,
    {
      gradient: string;
      accentBg: string;
      icon: string;
      labelSinhala: string;
      svgPattern: React.ReactNode;
    }
  > = {
    politics: {
      gradient: "from-stone-900 via-neutral-900 to-red-950",
      accentBg: "bg-red-500/20 text-red-300",
      icon: "🏛️",
      labelSinhala: "දේශපාලන වාර්තාකරණය",
      svgPattern: (
        <svg
          className="absolute inset-0 w-full h-full opacity-10"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <path d="M0 100 L50 20 L100 100 Z" fill="currentColor" />
          <rect x="20" y="40" width="10" height="60" fill="currentColor" />
          <rect x="45" y="40" width="10" height="60" fill="currentColor" />
          <rect x="70" y="40" width="10" height="60" fill="currentColor" />
        </svg>
      ),
    },
    economy: {
      gradient: "from-stone-900 via-slate-900 to-blue-950",
      accentBg: "bg-blue-500/20 text-blue-300",
      icon: "📈",
      labelSinhala: "ආර්ථික සහ වෙළඳපොළ විග්‍රහය",
      svgPattern: (
        <svg
          className="absolute inset-0 w-full h-full opacity-15"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <polyline
            points="0,80 25,65 50,75 75,40 100,20"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
          />
          <polyline
            points="0,90 30,80 60,60 100,50"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeDasharray="4"
          />
        </svg>
      ),
    },
    sports: {
      gradient: "from-stone-900 via-zinc-900 to-emerald-950",
      accentBg: "bg-emerald-500/20 text-emerald-300",
      icon: "🏏",
      labelSinhala: "ක්‍රීඩා ප්‍රවෘත්ති සංග්‍රහය",
      svgPattern: (
        <svg
          className="absolute inset-0 w-full h-full opacity-15"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <circle
            cx="50"
            cy="50"
            r="35"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M25 35 Q50 65 75 35"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M25 65 Q50 35 75 65"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      ),
    },
    technology: {
      gradient: "from-stone-900 via-neutral-900 to-cyan-950",
      accentBg: "bg-cyan-500/20 text-cyan-300",
      icon: "⚡",
      labelSinhala: "තාක්ෂණික සහ විද්‍යා",
      svgPattern: (
        <svg
          className="absolute inset-0 w-full h-full opacity-15"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <rect
            x="35"
            y="35"
            width="30"
            height="30"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <line x1="10" y1="50" x2="35" y2="50" stroke="currentColor" strokeWidth="2" />
          <line x1="65" y1="50" x2="90" y2="50" stroke="currentColor" strokeWidth="2" />
          <line x1="50" y1="10" x2="50" y2="35" stroke="currentColor" strokeWidth="2" />
          <line x1="50" y1="65" x2="50" y2="90" stroke="currentColor" strokeWidth="2" />
        </svg>
      ),
    },
    world: {
      gradient: "from-stone-900 via-neutral-900 to-slate-900",
      accentBg: "bg-slate-500/20 text-slate-300",
      icon: "🌐",
      labelSinhala: "ජාත්‍යන්තර ප්‍රවෘත්ති",
      svgPattern: (
        <svg
          className="absolute inset-0 w-full h-full opacity-15"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <circle
            cx="50"
            cy="50"
            r="40"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <ellipse
            cx="50"
            cy="50"
            rx="40"
            ry="18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <line x1="10" y1="50" x2="90" y2="50" stroke="currentColor" strokeWidth="2" />
          <line x1="50" y1="10" x2="50" y2="90" stroke="currentColor" strokeWidth="2" />
        </svg>
      ),
    },
    entertainment: {
      gradient: "from-stone-900 via-neutral-900 to-amber-950",
      accentBg: "bg-amber-500/20 text-amber-300",
      icon: "🎭",
      labelSinhala: "කලාව සහ සංස්කෘතිය",
      svgPattern: (
        <svg
          className="absolute inset-0 w-full h-full opacity-15"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <polygon
            points="50,15 62,38 88,40 68,58 74,83 50,70 26,83 32,58 12,40 38,38"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
      ),
    },
    editorial: {
      gradient: "from-stone-900 via-neutral-900 to-rose-950",
      accentBg: "bg-rose-500/20 text-rose-300",
      icon: "✒️",
      labelSinhala: "විශේෂාංග සහ විමර්ශන",
      svgPattern: (
        <svg
          className="absolute inset-0 w-full h-full opacity-15"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <path
            d="M20 80 Q50 30 80 20 Q70 60 20 80"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
          <line x1="20" y1="80" x2="35" y2="65" stroke="currentColor" strokeWidth="2" />
        </svg>
      ),
    },
  };

  const theme = categoryThemes[categorySlug.toLowerCase()] || categoryThemes.politics;

  const aspectClass =
    aspectRatio === "wide"
      ? "aspect-21/9"
      : aspectRatio === "4:3"
        ? "aspect-4/3"
        : "aspect-16/9";

  if (compact) {
    return (
      <div
        className={`relative w-full h-full overflow-hidden bg-linear-to-br ${theme.gradient} text-white flex items-center justify-center ${className}`}
      >
        {theme.svgPattern}
        <span className="relative z-10 text-lg opacity-80" aria-hidden="true">
          {theme.icon}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-linear-to-br ${theme.gradient} text-white flex flex-col justify-between p-4 sm:p-6 transition-all duration-300 group-hover:brightness-105 ${aspectClass} ${className}`}
    >
      {/* Decorative vector background */}
      {theme.svgPattern}

      {/* Top watermark badge */}
      <div
        className={`relative z-10 flex items-center ${showLabels ? "justify-between" : "justify-end"}`}
      >
        {showLabels && (
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm text-xs font-bold tracking-wide backdrop-blur-md ${theme.accentBg}`}
          >
            <span aria-hidden="true">{theme.icon}</span>
            <span>{theme.labelSinhala}</span>
          </span>
        )}
        <span className="text-[10px] font-bold tracking-widest text-white/40 uppercase">
          SANDESHAYA
        </span>
      </div>

      {/* Center visual accent */}
      <div className="relative z-10 my-auto text-center py-4">
        {isHero ? (
          <div className="max-w-md mx-auto">
            <div className="h-1 w-12 bg-primary mx-auto mb-3 rounded-full" />
            <span className="text-xs sm:text-sm font-semibold tracking-wide text-white/80 line-clamp-2">
              සන්දේශය විශේෂ විමර්ශනාත්මක වාර්තාව
            </span>
          </div>
        ) : (
          <div className="inline-block p-3 rounded-full bg-white/5 border border-white/10 backdrop-blur-xs">
            <span className="text-2xl opacity-75">{theme.icon}</span>
          </div>
        )}
      </div>

      {/* Bottom Authenticity Watermark */}
      {showLabels && (
        <div className="relative z-10 flex items-center pt-2 border-t border-white/10 text-[10px] text-white/60">
          <span className="font-medium truncate max-w-[200px]">
            ඡායාරූප: සන්දේශය මාධ්‍ය අංශය
          </span>
        </div>
      )}
    </div>
  );
};
