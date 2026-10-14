import React from "react";
import Link from "next/link";
import { PUBLIC_ROUTES } from "@/constants/routes";
import { ClientDate } from "./ClientDate";

export const Masthead: React.FC = () => {
  return (
    <header className="border-b border-border bg-card">
      {/* Top utility bar */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5 text-xs text-muted-foreground sm:px-6 lg:px-8">
        <div>
          <ClientDate />
          <span className="mx-2">•</span>
          <span className="font-medium text-foreground">Colombo, Sri Lanka</span>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/admin/login"
            className="hover:text-primary transition-colors font-medium"
          >
            Staff Portal
          </Link>
        </div>
      </div>

      {/* Main branding banner */}
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-center px-4 py-6 text-center sm:px-6 lg:px-8">
        <Link href={PUBLIC_ROUTES.HOME} className="group flex flex-col items-center">
          <span className="text-3xl font-extrabold tracking-tight text-primary sm:text-5xl">
            සන්දේශය
          </span>
          <span className="mt-1 text-xs font-bold tracking-[0.3em] uppercase text-foreground group-hover:text-primary transition-colors sm:text-sm">
            SANDESHAYA • NATIONAL DIGITAL JOURNALISM
          </span>
        </Link>
        <p className="mt-2 text-xs text-muted-foreground italic hidden sm:block">
          &ldquo;සත්‍යය සහ සාධාරණත්වය උදෙසා අපක්ෂපාතී ජාතික පුවත් සේවාව&rdquo;
        </p>
      </div>
    </header>
  );
};
