import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { EmptyState } from "../EmptyState";
import { Button } from "../Button";

describe("EmptyState", () => {
  it("renders title, description, and status role", () => {
    render(
      <EmptyState
        title="පුවත් හමු නොවීය (No Articles Found)"
        description="මෙම ප්‍රවර්ගය සඳහා තවමත් පුවත් ඇතුළත් කර නොමැත."
      />
    );

    expect(screen.getByRole("status")).toBeInTheDocument();
    expect(screen.getByText("පුවත් හමු නොවීය (No Articles Found)")).toBeInTheDocument();
    expect(
      screen.getByText("මෙම ප්‍රවර්ගය සඳහා තවමත් පුවත් ඇතුළත් කර නොමැත.")
    ).toBeInTheDocument();
  });

  it("renders custom action CTA when provided", () => {
    render(<EmptyState title="Empty Media" action={<Button>Upload Media</Button>} />);

    expect(screen.getByRole("button", { name: "Upload Media" })).toBeInTheDocument();
  });
});
