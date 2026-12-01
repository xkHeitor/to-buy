import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EmojiPicker } from "./emoji-picker";

describe("EmojiPicker", () => {
  it("opens the emoji palette when its trigger is clicked", () => {
    render(<EmojiPicker value="🛒" onChange={vi.fn()} label="Emoji da lista" />);
    fireEvent.click(screen.getByRole("button", { name: "Emoji da lista" }));
    expect(screen.getByRole("textbox", { name: "Buscar emoji" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "🍎" })).toBeInTheDocument();
  });

  it("includes additional emojis for drinks and everyday products", () => {
    render(<EmojiPicker value="🛒" onChange={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "Escolher emoji" }));
    expect(screen.getByRole("button", { name: "🧋" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "🧺" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "🪻" })).toBeInTheDocument();
  });

  it("returns the selected emoji and closes the palette", () => {
    const onChange = vi.fn();
    render(<EmojiPicker value="🛒" onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Escolher emoji" }));
    fireEvent.click(screen.getByRole("button", { name: "🍎" }));
    expect(onChange).toHaveBeenCalledWith("🍎");
    expect(screen.queryByRole("textbox", { name: "Buscar emoji" })).not.toBeInTheDocument();
  });
});
