import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Select } from "../Select";

describe("Select", () => {
  const options = [
    { value: "politics", label: "දේශපාලන (Politics)" },
    { value: "economy", label: "ආර්ථික (Economy)" },
    { value: "sports", label: "ක්‍රීඩා (Sports)", disabled: true },
  ];

  it("renders with options list and labels properly", () => {
    render(<Select label="Category" options={options} defaultValue="politics" />);

    expect(screen.getByLabelText("Category")).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toHaveValue("politics");
    expect(screen.getAllByRole("option")).toHaveLength(3);
  });

  it("handles user change selection", () => {
    const handleChange = vi.fn();
    render(<Select label="News Category" options={options} onChange={handleChange} />);

    const select = screen.getByRole("combobox");
    fireEvent.change(select, { target: { value: "economy" } });
    expect(handleChange).toHaveBeenCalled();
    expect(select).toHaveValue("economy");
  });

  it("displays error message and sets aria-invalid", () => {
    render(
      <Select
        label="Required Field"
        options={options}
        error="කරුණාකර ප්‍රවර්ගයක් තෝරන්න (Please select a category)"
      />
    );

    const select = screen.getByRole("combobox");
    expect(select).toHaveAttribute("aria-invalid", "true");
    expect(
      screen.getByText("කරුණාකර ප්‍රවර්ගයක් තෝරන්න (Please select a category)")
    ).toBeInTheDocument();
  });

  it("displays helperText when no error is present", () => {
    render(
      <Select
        label="Section"
        options={options}
        helperText="Choose the relevant section for the story."
      />
    );

    expect(
      screen.getByText("Choose the relevant section for the story.")
    ).toBeInTheDocument();
  });
});
