import React, { useState } from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ArticlePhotoField, validatePhotoFile } from "../ArticlePhotoField";
import type { ArticleBodyPhoto } from "../../types";

const uploadImage = vi.fn();
vi.mock("@/features/media/upload", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/features/media/upload")>()),
  uploadImage: (file: File) => uploadImage(file),
}));

// jsdom has no object URLs
URL.createObjectURL = vi.fn(() => "blob:preview");
URL.revokeObjectURL = vi.fn();

const makeFile = (name: string, type: string, bytes = 1024) =>
  new File([new Uint8Array(bytes)], name, { type });

/** Renders the field with real state, like ArticleForm does. */
function Harness({ onChange }: { onChange?: (p: ArticleBodyPhoto | null) => void }) {
  const [photo, setPhoto] = useState<ArticleBodyPhoto | null>(null);
  return (
    <ArticlePhotoField
      value={photo}
      onChange={(p) => {
        setPhoto(p);
        onChange?.(p);
      }}
    />
  );
}

describe("validatePhotoFile", () => {
  it("accepts JPG, PNG and WebP up to 10MB", () => {
    expect(validatePhotoFile(makeFile("a.jpg", "image/jpeg"))).toBeNull();
    expect(validatePhotoFile(makeFile("a.png", "image/png"))).toBeNull();
    expect(validatePhotoFile(makeFile("a.webp", "image/webp"))).toBeNull();
  });

  it("rejects other file types and files over 10MB", () => {
    expect(validatePhotoFile(makeFile("a.pdf", "application/pdf"))).toMatch(/JPG, PNG or WebP/);
    expect(validatePhotoFile(makeFile("big.jpg", "image/jpeg", 10 * 1024 * 1024 + 1))).toMatch(
      /larger than 10MB/
    );
  });
});

describe("ArticlePhotoField", () => {
  beforeEach(() => {
    uploadImage.mockReset();
    uploadImage.mockResolvedValue({
      success: true,
      data: { objectKey: "uploads/123-abc.jpg", url: "/media/123-abc/article.webp" },
    });
  });

  it("uploads a dropped photo and then shows caption and description fields", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);

    const zone = screen.getByTestId("article-photo-dropzone");
    fireEvent.dragEnter(zone);
    expect(screen.getByText("Drop the photo here")).toBeInTheDocument();

    fireEvent.drop(zone, { dataTransfer: { files: [makeFile("parliament.jpg", "image/jpeg")] } });

    await waitFor(() =>
      expect(onChange).toHaveBeenCalledWith({
        objectKey: "uploads/123-abc.jpg",
        caption: "",
        altText: "",
      })
    );
    expect(uploadImage).toHaveBeenCalledWith(
      expect.objectContaining({ name: "parliament.jpg", type: "image/jpeg", size: 1024 })
    );
    expect(screen.getByRole("img")).toHaveAttribute("src", "blob:preview");
    expect(screen.getByLabelText(/Caption/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Image description/)).toBeInTheDocument();
  });

  it("also accepts a photo chosen with the file picker", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);

    fireEvent.change(screen.getByTestId("article-photo-input"), {
      target: { files: [makeFile("photo.png", "image/png")] },
    });

    await waitFor(() => expect(onChange).toHaveBeenCalled());
    expect(onChange.mock.calls[0][0].objectKey).toBe("uploads/123-abc.jpg");
  });

  it("shows an error and does not upload a file of the wrong type", () => {
    render(<Harness />);

    fireEvent.drop(screen.getByTestId("article-photo-dropzone"), {
      dataTransfer: { files: [makeFile("notes.pdf", "application/pdf")] },
    });

    expect(screen.getByRole("alert")).toHaveTextContent("Only JPG, PNG or WebP");
    expect(uploadImage).not.toHaveBeenCalled();
  });

  it("shows the upload error and goes back to the drop zone if the upload is refused", async () => {
    uploadImage.mockResolvedValue({ success: false, error: "Unauthorized: Authentication required" });
    render(<Harness />);

    fireEvent.drop(screen.getByTestId("article-photo-dropzone"), {
      dataTransfer: { files: [makeFile("a.jpg", "image/jpeg")] },
    });

    expect(await screen.findByRole("alert")).toHaveTextContent("Unauthorized");
    expect(screen.getByTestId("article-photo-dropzone")).toBeInTheDocument();
  });

  it("removes the photo", async () => {
    const onChange = vi.fn();
    render(<Harness onChange={onChange} />);

    fireEvent.drop(screen.getByTestId("article-photo-dropzone"), {
      dataTransfer: { files: [makeFile("a.jpg", "image/jpeg")] },
    });
    // Wait for the upload to finish; Remove is disabled while it runs.
    await screen.findByText(/^Uploaded/);
    fireEvent.click(screen.getByRole("button", { name: "Remove" }));

    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(screen.getByTestId("article-photo-dropzone")).toBeInTheDocument();
  });
});
