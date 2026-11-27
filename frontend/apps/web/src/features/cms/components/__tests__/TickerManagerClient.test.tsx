import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, within } from "@testing-library/react";

const createTickerItem = vi.fn();
const setTickerItemActive = vi.fn();
const deleteTickerItem = vi.fn();
vi.mock("../../../ticker/actions/tickerActions", () => ({
  createTickerItem: (i: unknown) => createTickerItem(i),
  setTickerItemActive: (i: unknown) => setTickerItemActive(i),
  deleteTickerItem: (i: unknown) => deleteTickerItem(i),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

import { TickerManagerClient } from "../TickerManagerClient";
import type { CmsTickerItem } from "../../../ticker/types";

const WEATHER = "විශේෂ කාලගුණ නිවේදනය: බස්නාහිර සහ දකුණු පළාත්වලට තද වැසි";
const MARKET = "කොළඹ කොටස් වෙළෙඳපොළ සමස්ත මිල දර්ශකය ඉහළට";

const item = (overrides: Partial<CmsTickerItem>): CmsTickerItem => ({
  id: "11111111-1111-1111-1111-111111111111",
  text: WEATHER,
  linkUrl: "/article/weather-update",
  priority: 2,
  isActive: true,
  status: "live",
  expiresAt: null,
  createdBy: "Editor 1",
  createdAt: "2026-10-18T05:00:00.000Z",
  updatedAt: "2026-10-18T05:00:00.000Z",
  ...overrides,
});

const items = [
  item({}),
  item({
    id: "22222222-2222-2222-2222-222222222222",
    text: MARKET,
    linkUrl: null,
    priority: 1,
    isActive: false,
    status: "paused",
  }),
  item({
    id: "33333333-3333-3333-3333-333333333333",
    text: "Old expired alert text",
    priority: 0,
    status: "expired",
    expiresAt: "2026-10-18T06:00:00.000Z",
  }),
];

const row = (text: string) => screen.getAllByTestId("ticker-row").find((r) => r.textContent?.includes(text))!;

describe("TickerManagerClient", () => {
  beforeEach(() => {
    createTickerItem.mockReset();
    setTickerItemActive.mockReset();
    deleteTickerItem.mockReset();
  });

  it("shows each alert's priority and status, and previews only live alerts", () => {
    render(<TickerManagerClient initialItems={items} />);
    expect(screen.getByText("Breaking News Ticker Manager")).toBeInTheDocument();
    // Once in the table, twice in the looping preview strip.
    expect(screen.getAllByText(WEATHER)).toHaveLength(3);
    expect(screen.getAllByText(MARKET)).toHaveLength(1); // paused: table only
    expect(within(row(WEATHER)).getByText("● Live")).toBeInTheDocument();
    expect(within(row(MARKET)).getByText("○ Paused")).toBeInTheDocument();
    expect(within(row("Old expired")).getByText("Expired")).toBeInTheDocument();
    expect(within(row(WEATHER)).getByText(/Added by Editor 1/)).toBeInTheDocument();
  });

  it("can't pause or resume an expired alert", () => {
    render(<TickerManagerClient initialItems={items} />);
    expect(within(row("Old expired")).queryByText(/Pause|Resume/)).not.toBeInTheDocument();
    expect(within(row(MARKET)).getByText("Resume")).toBeInTheDocument();
  });

  it("pauses an alert through the server and updates the row", async () => {
    setTickerItemActive.mockResolvedValue({
      success: true,
      data: { ...items[0], isActive: false, status: "paused" },
    });
    render(<TickerManagerClient initialItems={items} />);
    fireEvent.click(within(row(WEATHER)).getByText("Pause"));
    await waitFor(() => expect(within(row(WEATHER)).getByText("○ Paused")).toBeInTheDocument());
    expect(setTickerItemActive).toHaveBeenCalledWith({ id: items[0].id, isActive: false });
    expect(screen.getByText(/No live alerts/)).toBeInTheDocument();
  });

  it("asks before deleting, then removes the alert", async () => {
    deleteTickerItem.mockResolvedValue({ success: true, data: {} });
    render(<TickerManagerClient initialItems={items} />);
    fireEvent.click(within(row(MARKET)).getByText("Delete"));
    expect(deleteTickerItem).not.toHaveBeenCalled();
    fireEvent.click(within(row(MARKET)).getByText("Confirm delete"));
    await waitFor(() => expect(screen.queryByText(MARKET)).not.toBeInTheDocument());
  });

  it("publishes a new alert with priority and end time", async () => {
    createTickerItem.mockResolvedValue({
      success: true,
      data: item({ id: "44444444-4444-4444-4444-444444444444", text: "New flash alert" }),
    });
    render(<TickerManagerClient initialItems={[]} />);
    fireEvent.change(screen.getByLabelText(/Alert Headline/), { target: { value: "New flash alert" } });
    fireEvent.change(screen.getByLabelText(/Link/), { target: { value: "/article/flash" } });
    fireEvent.change(screen.getByLabelText("Stop Showing After"), { target: { value: "6" } });
    fireEvent.click(screen.getByRole("button", { name: "Publish Alert" }));

    await waitFor(() =>
      expect(createTickerItem).toHaveBeenCalledWith({
        text: "New flash alert",
        linkUrl: "/article/flash",
        priority: 1,
        expiresInHours: 6,
      })
    );
    expect(await screen.findByText("Alert is now live on the site.")).toBeInTheDocument();
  });

  it("shows the server's reason when publishing fails", async () => {
    createTickerItem.mockResolvedValue({
      success: false,
      error: "Validation failed. Please verify your input.",
      fieldErrors: { linkUrl: ["Use one of our article links (/article/...) or a full https:// address"] },
    });
    render(<TickerManagerClient initialItems={[]} />);
    fireEvent.change(screen.getByLabelText(/Alert Headline/), { target: { value: "Alert with bad link" } });
    fireEvent.click(screen.getByRole("button", { name: "Publish Alert" }));
    expect(await screen.findByText(/Use one of our article links/)).toBeInTheDocument();
  });
});
