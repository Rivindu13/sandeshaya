import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";

const saveAdCampaign = vi.fn();
const setAdActive = vi.fn();
const removeAdCampaign = vi.fn();
vi.mock("../../../ads/actions/adActions", () => ({
  saveAdCampaign: (i: unknown) => saveAdCampaign(i),
  setAdActive: (i: unknown) => setAdActive(i),
  removeAdCampaign: (i: unknown) => removeAdCampaign(i),
}));
vi.mock("@/features/media/upload", () => ({ uploadImage: vi.fn(), mediaUrl: vi.fn() }));

import { AdManagerClient } from "../AdManagerClient";
import type { CmsAd } from "../../../ads/types";

const headerAd: CmsAd = {
  id: "11111111-1111-1111-1111-111111111111",
  slot: "header",
  title: "Commercial Bank Digital Banking",
  imageUrl: "https://cdn.example.com/banner.jpg",
  imageObjectKey: null,
  externalImageUrl: "https://cdn.example.com/banner.jpg",
  destinationUrl: "https://example.com/bank",
  isActive: true,
  startsAt: null,
  endsAt: "2026-12-31T18:29:00.000Z",
  status: "live",
  impressions: 2000,
  clicks: 50,
  updatedBy: "Admin",
  updatedAt: "2026-11-20T08:00:00Z",
};

const placement = (slot: string) => screen.getByTestId(`placement-${slot}`);

describe("AdManagerClient", () => {
  beforeEach(() => {
    saveAdCampaign.mockReset();
    setAdActive.mockReset();
    removeAdCampaign.mockReset();
  });

  it("lists every placement, including the pop-up, with real stats", () => {
    render(<AdManagerClient initialAds={[headerAd]} />);
    expect(screen.getByText("Advertisement Campaign Manager")).toBeInTheDocument();
    for (const name of ["Top Masthead Leaderboard", "In-Feed Article Native Slot", "Bottom Footer Leaderboard", "Homepage Pop-up"]) {
      expect(screen.getByText(name)).toBeInTheDocument();
    }
    expect(within(placement("header")).getByText("2,000")).toBeInTheDocument();
    expect(within(placement("header")).getByText("2.50%")).toBeInTheDocument();
    expect(within(placement("header")).getByText(/Until/)).toBeInTheDocument();
    expect(within(placement("sidebar")).getByText(/hidden on the live site/)).toBeInTheDocument();
    expect(screen.getByText("1 / 7")).toBeInTheDocument();
  });

  it("assigns a campaign to an empty placement", async () => {
    saveAdCampaign.mockResolvedValue({
      success: true,
      data: { ...headerAd, id: "2", slot: "sidebar", title: "Sidebar sponsor" },
    });
    render(<AdManagerClient initialAds={[]} />);
    fireEvent.click(within(placement("sidebar")).getByRole("button", { name: /\+ Assign Campaign/ }));
    expect(screen.getByText(/Configure Placement: Right Rail Premium Rectangle/)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Campaign Sponsor Title/), { target: { value: "Sidebar sponsor" } });
    fireEvent.change(screen.getByLabelText(/Destination Landing Page URL/), { target: { value: "https://sponsor.example" } });
    fireEvent.change(screen.getByLabelText(/Or paste a banner image URL/), { target: { value: "https://cdn.example/b.png" } });
    fireEvent.click(screen.getByRole("button", { name: "Save & Apply Placement" }));

    await waitFor(() =>
      expect(saveAdCampaign).toHaveBeenCalledWith(
        expect.objectContaining({
          slot: "sidebar",
          title: "Sidebar sponsor",
          destinationUrl: "https://sponsor.example",
          imageUrl: "https://cdn.example/b.png",
          imageObjectKey: null,
          isActive: true,
          startsAt: null,
          endsAt: null,
        })
      )
    );
    expect(await within(placement("sidebar")).findByText("Sidebar sponsor")).toBeInTheDocument();
  });

  it("pauses through the server", async () => {
    setAdActive.mockResolvedValue({ success: true, data: { ...headerAd, isActive: false, status: "paused" } });
    render(<AdManagerClient initialAds={[headerAd]} />);
    fireEvent.click(within(placement("header")).getByRole("button", { name: "Pause" }));
    await waitFor(() => expect(within(placement("header")).getByRole("button", { name: "Resume" })).toBeInTheDocument());
    expect(setAdActive).toHaveBeenCalledWith({ slot: "header", isActive: false });
  });

  it("asks before removing a campaign", async () => {
    removeAdCampaign.mockResolvedValue({ success: true, data: { slot: "header" } });
    render(<AdManagerClient initialAds={[headerAd]} />);
    fireEvent.click(within(placement("header")).getByRole("button", { name: "Unassign" }));
    expect(removeAdCampaign).not.toHaveBeenCalled();
    fireEvent.click(within(placement("header")).getByRole("button", { name: "Confirm remove" }));
    await waitFor(() => expect(within(placement("header")).getByText(/hidden on the live site/)).toBeInTheDocument());
  });

  it("shows the server's reason when a save is refused", async () => {
    saveAdCampaign.mockResolvedValue({
      success: false,
      error: "Validation failed. Please verify your input.",
      fieldErrors: { destinationUrl: ["The ad link must be a full https:// address"] },
    });
    render(<AdManagerClient initialAds={[headerAd]} />);
    fireEvent.click(within(placement("header")).getByRole("button", { name: "Edit Campaign" }));
    fireEvent.click(screen.getByRole("button", { name: "Save & Apply Placement" }));
    expect(await screen.findByText("The ad link must be a full https:// address")).toBeInTheDocument();
  });
});
