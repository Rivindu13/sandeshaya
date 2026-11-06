import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ErrorState } from "../ErrorState";

describe("ErrorState", () => {
  it("renders with alert role, default title, and error message", () => {
    render(<ErrorState message="නවතම තොරතුරු ලබාගැනීමේදී ගැටලුවක් මතු විය." />);

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(
      screen.getByText("දෝෂයක් සිදු විය (Something went wrong)")
    ).toBeInTheDocument();
    expect(
      screen.getByText("නවතම තොරතුරු ලබාගැනීමේදී ගැටලුවක් මතු විය.")
    ).toBeInTheDocument();
  });

  it("renders custom retry button and calls onRetry handler", () => {
    const handleRetry = vi.fn();
    render(
      <ErrorState
        title="Network Error"
        message="Please check your connection."
        onRetry={handleRetry}
        retryLabel="Try Again Now"
      />
    );

    const retryBtn = screen.getByRole("button", { name: "Try Again Now" });
    expect(retryBtn).toBeInTheDocument();
    fireEvent.click(retryBtn);
    expect(handleRetry).toHaveBeenCalledTimes(1);
  });
});
