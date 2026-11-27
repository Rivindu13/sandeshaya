"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { createSafeAction } from "@/lib/safe-action";
import { apiFetch, userMessage } from "@/lib/api-client";
import {
  clearSessionCookie,
  clientIpHeader,
  getSessionToken,
  setSessionCookie,
} from "@/lib/auth";
import { ADMIN_ROUTES } from "@/constants/routes";

/*
 * Staff login, step 1: email + password. On success the backend emails a
 * 6-digit code (printed in the API terminal during development).
 */
export const startLogin = createSafeAction(
  z.object({
    email: z.string().trim().email("Please enter a valid email address"),
    password: z.string().min(1, "Please enter your password").max(128),
  }),
  async (credentials) => {
    try {
      return await apiFetch<{ challengeId: string; sentTo: string; expiresInSeconds: number }>(
        "/api/v1/auth/login",
        { method: "POST", json: credentials, headers: await clientIpHeader() }
      );
    } catch (error) {
      throw new Error(userMessage(error));
    }
  }
);

/* Step 2: the emailed code. On success the session cookie is set. */
export const verifyLoginCode = createSafeAction(
  z.object({
    challengeId: z.string().uuid(),
    code: z.string().trim().regex(/^\d{6}$/, "The code is 6 digits"),
  }),
  async (input) => {
    try {
      const session = await apiFetch<{ token: string; expiresAt: string }>(
        "/api/v1/auth/verify",
        { method: "POST", json: input, headers: await clientIpHeader() }
      );
      await setSessionCookie(session.token, session.expiresAt);
      return { signedIn: true };
    } catch (error) {
      throw new Error(userMessage(error));
    }
  }
);

/* Ask for a password reset link (same answer whether or not the email exists). */
export const requestPasswordReset = createSafeAction(
  z.object({ email: z.string().trim().email("Please enter a valid email address") }),
  async (input) => {
    try {
      return await apiFetch<{ message: string }>("/api/v1/auth/password/forgot", {
        method: "POST",
        json: input,
        headers: await clientIpHeader(),
      });
    } catch (error) {
      throw new Error(userMessage(error));
    }
  }
);

/* Set a new password from an invite or reset link. */
export const resetPassword = createSafeAction(
  z
    .object({
      token: z.string().min(20, "This link is incomplete. Please use the full link."),
      password: z
        .string()
        .min(10, "Use at least 10 characters")
        .max(128, "Use at most 128 characters"),
      confirm: z.string(),
    })
    .refine((v) => v.password === v.confirm, {
      message: "The two passwords don't match",
      path: ["confirm"],
    }),
  async ({ token, password }) => {
    try {
      await apiFetch<void>("/api/v1/auth/password/reset", {
        method: "POST",
        json: { token, password },
        headers: await clientIpHeader(),
      });
      return { reset: true };
    } catch (error) {
      throw new Error(userMessage(error));
    }
  }
);

/* End this session on the backend and in the browser, then go to the login page. */
export async function logout(): Promise<void> {
  const token = await getSessionToken();
  if (token) {
    try {
      await apiFetch<void>("/api/v1/auth/logout", { method: "POST", token });
    } catch {
      // Already expired or backend down: clearing the cookie still signs out here.
    }
  }
  await clearSessionCookie();
  redirect(ADMIN_ROUTES.LOGIN);
}
