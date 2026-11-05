import React from "react";
import Link from "next/link";
import { LoginForm } from "../components/LoginForm";
import { PUBLIC_ROUTES } from "@/constants/routes";

export const LoginView: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
      <LoginForm />
      <div className="mt-6 text-center">
        <Link
          href={PUBLIC_ROUTES.HOME}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          ← Return to Public News Website
        </Link>
      </div>
    </div>
  );
};
