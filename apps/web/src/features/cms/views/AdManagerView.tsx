import React from "react";

export const AdManagerView: React.FC = () => {
  const placements = [
    { slot: "header", name: "Top Masthead Leaderboard", size: "970x250 / 728x90" },
    { slot: "sidebar", name: "Right Rail Rectangle", size: "300x250 / 300x600" },
    { slot: "in-feed", name: "In-Feed Article Native Slot", size: "Responsive" },
    { slot: "footer", name: "Bottom Footer Leaderboard", size: "728x90" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Advertisement Campaign Manager
        </h2>
        <p className="text-sm text-muted-foreground">
          Manage sponsor placements, banner assets, and impression tracking.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {placements.map((p) => (
          <div
            key={p.slot}
            className="rounded-lg border border-border bg-card p-5 space-y-2"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-foreground">{p.name}</h3>
              <span className="text-xs font-mono uppercase bg-muted px-2 py-0.5 rounded-sm">
                {p.slot}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">Recommended size: {p.size}</p>
            <div className="pt-2 flex items-center justify-between text-xs border-t border-border">
              <span className="text-muted-foreground">No active campaign assigned</span>
              <button className="text-primary font-semibold hover:underline cursor-pointer">
                + Assign Banner
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
