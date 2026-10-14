import React from "react";
import { getActiveTickerItems } from "../../ticker/queries/tickerQueries";

export const TickerManagerView: React.FC = async () => {
  const items = await getActiveTickerItems();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Breaking News Ticker Manager
        </h2>
        <p className="text-sm text-muted-foreground">
          Control live ticker alerts that appear across the public header.
        </p>
      </div>

      <div className="rounded-lg border border-border bg-card overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-muted text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Ticker Headline</th>
              <th className="px-4 py-3">Link URL</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.map((item) => (
              <tr key={item.id} className="hover:bg-secondary/50">
                <td className="px-4 py-3 font-medium text-foreground">{item.text}</td>
                <td className="px-4 py-3 text-xs text-muted-foreground">
                  {item.linkUrl || "None"}
                </td>
                <td className="px-4 py-3 text-xs font-bold">{item.priority}</td>
                <td className="px-4 py-3">
                  <span className="px-2 py-0.5 rounded-xs text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                    Active
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
