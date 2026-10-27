import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MediaLibraryClient } from "../MediaLibraryClient";
import { MediaAsset } from "../../types";

const mockAssets: MediaAsset[] = [
  {
    id: "media-01",
    objectKey: "public/processed/parliament-hall-watermarked.webp",
    rendition: "watermarked",
    mimeType: "image/webp",
    byteSize: 245000,
    width: 1200,
    height: 800,
    creditLine: "සන්දේශය ඡායාරූප අංශය",
    processingStatus: "ready",
    createdAt: "2026-10-14T08:00:00.000Z",
  },
  {
    id: "media-04",
    objectKey: "private/originals/presidential-summit-raw.cr3",
    rendition: "original",
    mimeType: "image/x-canon-cr3",
    byteSize: 34500000,
    width: 6000,
    height: 4000,
    creditLine: "Internal Newsroom Vault",
    processingStatus: "quarantine",
    createdAt: "2026-10-14T06:15:00.000Z",
  },
];

describe("MediaLibraryClient", () => {
  it("renders media assets and rendition tabs", () => {
    render(<MediaLibraryClient initialAssets={mockAssets} />);

    expect(screen.getByText("Media Library & Storage Pipeline")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "All Assets" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Watermarked (Public)" })).toBeInTheDocument();
    expect(screen.getByText("parliament-hall-watermarked.webp")).toBeInTheDocument();
    expect(screen.getByText("presidential-summit-raw.cr3")).toBeInTheDocument();
  });

  it("filters assets when clicking a rendition tab", () => {
    render(<MediaLibraryClient initialAssets={mockAssets} />);

    const watermarkedTab = screen.getByRole("tab", { name: "Watermarked (Public)" });
    fireEvent.click(watermarkedTab);

    expect(screen.getByText("parliament-hall-watermarked.webp")).toBeInTheDocument();
    expect(screen.queryByText("presidential-summit-raw.cr3")).not.toBeInTheDocument();
  });

  it("filters assets by search query", () => {
    render(<MediaLibraryClient initialAssets={mockAssets} />);

    const searchInput = screen.getByPlaceholderText("Search assets by key...");
    fireEvent.change(searchInput, { target: { value: "parliament" } });

    expect(screen.getByText("parliament-hall-watermarked.webp")).toBeInTheDocument();
    expect(screen.queryByText("presidential-summit-raw.cr3")).not.toBeInTheDocument();
  });
});
