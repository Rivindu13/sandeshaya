"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ADMIN_ROUTES, PUBLIC_ROUTES } from "@/constants/routes";
import { ROLES, ROLE_LABELS } from "@/constants/roles";
import { EDITOR_PERMISSIONS, hasPermission, type EditorPermission } from "@/constants/permissions";
import type { SessionUser } from "@/types/session";
import { Avatar, IconButton } from "@/components/ui";
import { logout } from "@/features/auth/actions/authActions";

export interface AdminLayoutProps {
  children: React.ReactNode;
  /** The signed-in CMS account, or null when nobody is signed in. */
  currentUser?: SessionUser | null;
}

type NavItem = {
  label: string;
  href: string;
  /** Who can see this item: "admin" = Admin only; a permission = Admin or Editors with it. */
  require?: "admin" | EditorPermission;
};

const AdminLayoutInner: React.FC<AdminLayoutProps> = ({
  children,
  currentUser = null,
}) => {
  const pathname = usePathname();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const canSee = (item: NavItem) => {
    if (!item.require) return true;
    if (!currentUser) return false;
    if (item.require === "admin") return currentUser.role === ROLES.ADMIN;
    return hasPermission(currentUser, item.require);
  };

  const allNavItems: NavItem[] = [
    {
      label: "Dashboard",
      href: ADMIN_ROUTES.DASHBOARD,
    },
    { label: "Articles", href: ADMIN_ROUTES.ARTICLES },
    {
      label: "Media Library",
      href: ADMIN_ROUTES.MEDIA,
      require: EDITOR_PERMISSIONS.MEDIA_UPLOAD,
    },
    {
      label: "Ticker Manager",
      href: ADMIN_ROUTES.TICKER,
      require: EDITOR_PERMISSIONS.TICKER_MANAGE,
    },
    {
      label: "Comments",
      href: ADMIN_ROUTES.COMMENTS,
      require: EDITOR_PERMISSIONS.COMMENTS_MODERATE,
    },
    {
      label: "Ad Manager",
      href: ADMIN_ROUTES.ADS,
      require: EDITOR_PERMISSIONS.ADS_MANAGE,
    },
    {
      label: "Users",
      href: ADMIN_ROUTES.USERS,
      require: "admin",
    },
    {
      label: "Activity Log",
      href: ADMIN_ROUTES.ACTIVITY,
      require: "admin",
    },
    {
      label: "My Profile",
      href: ADMIN_ROUTES.PROFILE,
    },
  ];
  const navItems = allNavItems.filter(canSee);

  const currentNav = navItems.find(
    (item) =>
      item.href === pathname ||
      (item.href !== ADMIN_ROUTES.DASHBOARD && pathname?.startsWith(item.href))
  );

  const sidebarNavContent = (
    <>
      <div className="p-4 border-b border-border flex items-center justify-between">
        <Link
          href={ADMIN_ROUTES.DASHBOARD}
          className="font-bold text-lg text-primary flex items-center gap-2"
        >
          <span>සන්දේශය CMS</span>
        </Link>
        {/* Who is signed in: Admin or Editor */}
        {currentUser && (
          <span
            className="text-[11px] px-2 py-0.5 rounded-sm bg-primary/10 text-primary font-bold uppercase tracking-wider"
            title={`Logged in as ${ROLE_LABELS[currentUser.role]}`}
            data-testid="role-badge"
          >
            {currentUser.role === ROLES.ADMIN ? "Admin" : "Editor"}
          </span>
        )}
      </div>

      <nav
        className="flex-1 p-3 space-y-1 overflow-y-auto"
        aria-label="CMS Admin Navigation"
      >
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== ADMIN_ROUTES.DASHBOARD &&
              pathname?.startsWith(`${item.href}/`));

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMobileSidebarOpen(false)}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                isActive
                  ? "bg-primary text-primary-foreground font-semibold shadow-xs"
                  : "text-foreground hover:bg-secondary"
              }`}
            >
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border space-y-3">
        <Link
          href={PUBLIC_ROUTES.HOME}
          target="_blank"
          className="flex items-center gap-2 text-xs font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <span>↗</span> View Public Website
        </Link>
        <div className="pt-2 border-t border-border/60 flex items-center gap-2 text-xs text-muted-foreground">
          <Avatar
            name={currentUser?.name ?? "Guest"}
            alt={currentUser?.name ?? "Not signed in"}
            size="xs"
            status={currentUser ? "online" : undefined}
          />
          <span className="truncate">
            {currentUser ? (
              <>
                Logged in as{" "}
                <Link
                  href={ADMIN_ROUTES.PROFILE}
                  onClick={() => setIsMobileSidebarOpen(false)}
                  className="font-bold text-foreground hover:underline"
                >
                  {currentUser.name}
                </Link>
                <span className="block text-[11px]">{ROLE_LABELS[currentUser.role]}</span>
              </>
            ) : (
              "Not signed in"
            )}
          </span>
        </div>

        {currentUser && (
          <form action={logout}>
            <button
              type="submit"
              className="w-full rounded-md border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
            >
              Sign out (ඉවත් වන්න)
            </button>
          </form>
        )}

      </div>
    </>
  );

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Desktop Persistent Sidebar */}
      <aside
        className="hidden lg:flex w-64 border-r border-border bg-card flex-col shrink-0"
        aria-label="Sidebar navigation"
      >
        {sidebarNavContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {isMobileSidebarOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="CMS Mobile Navigation"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setIsMobileSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="relative flex flex-col w-4/5 max-w-xs bg-card border-r border-border shadow-2xl z-10 animate-in slide-in-from-left duration-250">
            <div className="flex justify-end p-2 border-b border-border">
              <IconButton
                onClick={() => setIsMobileSidebarOpen(false)}
                aria-label="Close admin menu"
                variant="ghost"
                size="sm"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  stroke="currentColor"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </IconButton>
            </div>
            {sidebarNavContent}
          </div>
        </div>
      )}

      {/* Main Administrative Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-border bg-card px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            {/* Mobile Sidebar Toggle Button */}
            <IconButton
              onClick={() => setIsMobileSidebarOpen(true)}
              aria-label="Open admin sidebar"
              variant="ghost"
              size="sm"
              className="lg:hidden"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="currentColor"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5"
                />
              </svg>
            </IconButton>

            <h1 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <span className="text-muted-foreground hidden sm:inline">CMS &gt;</span>
              <span>{currentNav ? currentNav.label : "Editorial Management"}</span>
            </h1>
          </div>

          <div className="flex items-center gap-4">
            {/* Ends the session on the server, not just a link to the login page. */}
            <form action={logout}>
              <button
                type="submit"
                className="text-xs font-medium text-muted-foreground hover:text-destructive transition-colors cursor-pointer"
              >
                Sign out
              </button>
            </form>
          </div>
        </header>

        <main id="admin-main-content" className="flex-1 p-4 sm:p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export const AdminLayout: React.FC<AdminLayoutProps> = (props) => {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex bg-background text-foreground">
          <div className="hidden lg:block w-64 border-r border-border bg-card shrink-0" />
          <div className="flex-1 flex flex-col min-w-0">
            <div className="h-14 border-b border-border bg-card" />
            <div className="flex-1 p-6" />
          </div>
        </div>
      }
    >
      <AdminLayoutInner {...props} />
    </Suspense>
  );
};
