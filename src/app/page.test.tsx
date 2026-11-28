import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import HomePage from "./page";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }) }));

describe("HomePage", () => {
  it("should render the app title when the home page loads", () => {
    render(<HomePage />);
    expect(screen.getByRole("heading", { name: "to-buy" })).toBeInTheDocument();
  });

  it("should offer local demo access when running in development", () => {
    render(<HomePage />);
    expect(screen.getByRole("button", { name: "Experimentar agora" })).toBeInTheDocument();
  });
});
