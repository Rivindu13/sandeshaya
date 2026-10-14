import React from "react";
import Link from "next/link";
import { ADMIN_ROUTES, PUBLIC_ROUTES } from "@/constants/routes";
import { Avatar } from "@/components/ui";

export interface AdminLayoutProps {
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const navItems = [
    { label: "Dashboard", href: ADMIN_ROUTES.DASHBOARD, icon: "📊" },
    { label: "Articles", href: ADMIN_ROUTES.ARTICLES, icon: "📰" },
    { label: "Media Library", href: ADMIN_ROUTES.MEDIA, icon: "🖼️" },
    { label: "Ticker Manager", href: ADMIN_ROUTES.TICKER, icon: "⚡" },
    { label: "Ad Manager", href: ADMIN_ROUTES.ADS, icon: "📢" },
  ];

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card flex flex-col shrink-0">
        <div className="p-4 border-b border-border flex items-center justify-between">
          <Link href={ADMIN_ROUTES.DASHBOARD} className="font-bold text-lg text-primary">
            සන්දේශය CMS
          </Link>
          <span className="text-xs px-2 py-0.5 rounded-sm bg-accent text-accent-foreground font-semibold">
            Admin
          </span>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md text-foreground hover:bg-secondary transition-colors"
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-border space-y-2">
          <Link
            href={PUBLIC_ROUTES.HOME}
            target="_blank"
            className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"
          >
            <span>↗</span> View Public Website
          </Link>
          <div className="pt-2 flex items-center gap-2 text-xs text-muted-foreground">
            <Avatar name="Admin" alt="Admin user" size="xs" status="online" />
            <span>
              Logged in as <strong className="text-foreground">Admin</strong>
            </span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-border bg-card px-6 flex items-center justify-between">
          <h1 className="text-sm font-semibold text-muted-foreground">
            Editorial Management System
          </h1>
          <div className="flex items-center gap-4">
            <Link
              href="/admin/login"
              className="text-xs text-muted-foreground hover:text-destructive transition-colors"
            >
              Sign out
            </Link>
          </div>
        </header>
        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
};
