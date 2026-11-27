import React, { useState } from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BannerUploadField, parseSizes, validateBannerFile } from "../BannerUploadField";

const uploadImage = vi.fn();
vi.mock("@/features/media/upload", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/features/media/upload")>()),
  uploadImage: (file: File) => uploadImage(file),
}));

URL.createObjectURL = vi.fn(() => "blob:banner-preview");
URL.revokeObjectURL = vi.fn();

// jsdom never loads images; fake one that "loads" with a chosen pixel size.
let fakeImageSize = { width: 728, height: 90 };
class FakeImage {
  onload: (() => void) | null = null;
  onerror: (() => void) | null = null;
  naturalWidth = 0;
  naturalHeight = 0;
  set src(_value: string) {
    this.naturalWidth = fakeImageSize.width;
    this.naturalHeight = fakeImageSize.height;
    setTimeout(() => this.onload?.(), 0);
  }
}
const RealImage = globalThis.Image;

const makeFile = (name: string, type: string, bytes = 2048) =>
  new File([new Uint8Array(bytes)], name, { type });

function Harness({
  recommendedSize = "728x90",
  onChange,
}: {
  recommendedSize?: string;
  onChange?: (url: string, key: string | null) => void;
}) {
  const [url, setUrl] = useState("");
  return (
    <BannerUploadField
      imageUrl={url}
      recommendedSize={recommendedSize}
      onChange={(u, k) => {
        setUrl(u);
        onChange?.(u, k);
      }}
    />
  );
}

describe("banner helpers", () => {
  it("reads every size in a recommended-size label", () => {
    expect(parseSizes("970x250 / 728x90")).toEqual([
      { width: 970, height: 250 },
      { width: 728, height: 90 },
    ]);
    expect(parseSizes("Responsive (680x150)")).toEqual([{ width: 680, height: 150 }]);
  });

  it("accepts JPG, PNG and WebP up to 10MB only", () => {
    expect(validateBannerFile(makeFile("a.png", "image/png"))).toBeNull();
    expect(validateBannerFile(makeFile("a.gif", "image/gif"))).toMatch(/JPG, PNG or WebP/);
    expect(validateBannerFile(makeFile("a.jpg", "image/jpeg", 10 * 1024 * 1024 + 1))).toMatch(
      /larger than 10MB/
    );
  });
});

describe("BannerUploadField", () => {
  beforeEach(() => {
    fakeImageSize = { width: 728, height: 90 };
    globalThis.Image = FakeImage as unknown as typeof Image;
    uploadImage.mockReset();
    uploadImage.mockResolvedValue({
      success: true,
      data: { objectKey: "uploads/1-banner", url: "/media/1-banner/article.webp" },
    });
  });
  afterEach(() => {
    globalThis.Image = RealImage;
  });

  it("uploads a dropped banner and shows a preview", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);

    const zone = screen.getByTestId("banner-dropzone");
    fireEvent.dragEnter(zone);
    expect(screen.getByText("Drop the banner here")).toBeInTheDocument();
    fireEvent.drop(zone, { dataTransfer: { files: [makeFile("bank.png", "image/png")] } });

    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith("/media/1-banner/article.webp", "uploads/1-banner")
    );
    expect(screen.getByAltText("Banner preview")).toHaveAttribute("src", "/media/1-banner/article.webp");
    expect(screen.getByText("Uploaded: bank.png")).toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument(); // right size, no warning
  });

  it("accepts a banner chosen from a folder", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);

    fireEvent.change(screen.getByTestId("banner-file-input"), {
      target: { files: [makeFile("bank.jpg", "image/jpeg")] },
    });

    await waitFor(() => expect(onChange).toHaveBeenCalled());
    expect(uploadImage).toHaveBeenCalledWith(
      expect.objectContaining({ name: "bank.jpg", type: "image/jpeg", size: 2048 })
    );
  });

  it("warns when the banner isn't the placement's size, but still uploads it", async () => {
    fakeImageSize = { width: 300, height: 250 };
    const onChange = vi.fn();
    render(<Harness recommendedSize="728x90" onChange={onChange} />);

    fireEvent.drop(screen.getByTestId("banner-dropzone"), {
      dataTransfer: { files: [makeFile("wrong.png", "image/png")] },
    });

    expect(await screen.findByRole("status")).toHaveTextContent("300×250px");
    await waitFor(() => expect(onChange).toHaveBeenCalled());
  });

  it("rejects other file types without uploading", () => {
    render(<Harness />);
    fireEvent.drop(screen.getByTestId("banner-dropzone"), {
      dataTransfer: { files: [makeFile("brief.pdf", "application/pdf")] },
    });
    expect(screen.getByRole("alert")).toHaveTextContent("Only JPG, PNG or WebP");
    expect(uploadImage).not.toHaveBeenCalled();
  });

  it("removes the banner", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);
    fireEvent.drop(screen.getByTestId("banner-dropzone"), {
      dataTransfer: { files: [makeFile("bank.png", "image/png")] },
    });
    await screen.findByText("Uploaded: bank.png");

    fireEvent.click(screen.getByRole("button", { name: "Remove" }));
    expect(onChange).toHaveBeenLastCalledWith("", null);
    expect(screen.getByTestId("banner-dropzone")).toBeInTheDocument();
  });
});
