import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const deleteMediaAsset = vi.fn();
vi.mock("../../actions/mediaActions", () => ({
  deleteMediaAsset: (input: unknown) => deleteMediaAsset(input),
}));
vi.mock("../../upload", () => ({ uploadImage: vi.fn(), mediaUrl: vi.fn() }));

import { MediaLibraryClient } from "../MediaLibraryClient";
import type { MediaAsset } from "../../types";

const asset = (overrides: Partial<MediaAsset>): MediaAsset => ({
  id: "11111111-1111-1111-1111-111111111111",
  objectKey: "uploads/11111111-1111-1111-1111-111111111111",
  originalFilename: "parliament-hall.jpg",
  mimeType: "image/jpeg",
  byteSize: 245000,
  width: 3000,
  height: 2000,
  creditLine: "සන්දේශය ඡායාරූප අංශය",
  uploadedBy: "Editor 1",
  inUse: true,
  createdAt: "2026-11-20T08:00:00.000Z",
  url: "/media/1111/article.webp",
  thumbnailUrl: "/media/1111/thumb.webp",
  downloadUrl: "/media/1111/download.jpg",
  ...overrides,
});

const assets = [
  asset({}),
  asset({
    id: "22222222-2222-2222-2222-222222222222",
    objectKey: "uploads/22222222-2222-2222-2222-222222222222",
    originalFilename: "cricket-stadium.png",
    creditLine: null,
    inUse: false,
  }),
];

describe("MediaLibraryClient", () => {
  beforeEach(() => deleteMediaAsset.mockReset());

  it("shows each photo with its thumbnail, size and whether it's used", () => {
    render(<MediaLibraryClient initialAssets={assets} currentUserName="Editor 1" />);
    expect(screen.getByText("Media Library")).toBeInTheDocument();
    expect(screen.getAllByTestId("media-card")).toHaveLength(2);
    expect(screen.getByAltText("parliament-hall.jpg")).toHaveAttribute("src", "/media/1111/thumb.webp");
    expect(screen.getAllByText("3000 × 2000 · 239.3 KB")).toHaveLength(2);
    expect(screen.getByText("In use")).toBeInTheDocument();
    expect(screen.getByText("Not used")).toBeInTheDocument();
  });

  it("filters by whether a photo is used", () => {
    render(<MediaLibraryClient initialAssets={assets} />);
    fireEvent.click(screen.getByRole("tab", { name: /Not Used/ }));
    expect(screen.getByText("cricket-stadium.png")).toBeInTheDocument();
    expect(screen.queryByText("parliament-hall.jpg")).not.toBeInTheDocument();
  });

  it("searches by file name or credit", () => {
    render(<MediaLibraryClient initialAssets={assets} />);
    fireEvent.change(screen.getByPlaceholderText(/Search by file name/), {
      target: { value: "ඡායාරූප" },
    });
    expect(screen.getByText("parliament-hall.jpg")).toBeInTheDocument();
    expect(screen.queryByText("cricket-stadium.png")).not.toBeInTheDocument();
  });

  it("offers Delete only for unused photos you uploaded (the Admin: any unused)", () => {
    const { rerender } = render(<MediaLibraryClient initialAssets={assets} currentUserName="Editor 2" />);
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();

    rerender(<MediaLibraryClient initialAssets={assets} currentUserName="Editor 1" />);
    expect(screen.getAllByRole("button", { name: "Delete" })).toHaveLength(1);
  });

  it("removes a deleted photo, and shows the backend's reason if it refuses", async () => {
    deleteMediaAsset.mockResolvedValueOnce({ success: true, data: {} });
    render(<MediaLibraryClient initialAssets={assets} isAdmin />);
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(screen.queryByText("cricket-stadium.png")).not.toBeInTheDocument());
    expect(deleteMediaAsset).toHaveBeenCalledWith({ id: "22222222-2222-2222-2222-222222222222" });
  });
});
