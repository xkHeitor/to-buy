import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HomePage from "./page";

describe("HomePage", () => {
  it("should render the app title when the home page loads", () => {
    render(<HomePage />);

    expect(screen.getByRole("heading", { name: "to-buy" })).toBeInTheDocument();
  });
});
