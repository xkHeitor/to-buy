"use client";

import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DemoListDetail } from "./demo-list-detail";

const mocks = vi.hoisted(() => ({
  useDemo: vi.fn(),
  push: vi.fn(),
  clearPurchasedItems: vi.fn(),
}));

vi.mock("next/link", () => ({
  default: ({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => (
    <a href={href} {...props}>{children}</a>
  ),
}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock("@/features/auth/components/auth-gate", () => ({ useAuthUser: () => null }));
vi.mock("./demo-provider", () => ({ useDemo: mocks.useDemo }));
vi.mock("@/shared/ui/confirm-dialog", () => ({
  ConfirmDialog: ({ open, title, description, confirmLabel, onConfirm, onClose }: {
    open: boolean;
    title: string;
    description: string;
    confirmLabel: string;
    onConfirm: () => void;
    onClose: () => void;
  }) => open ? (
    <div role="dialog">
      <h2>{title}</h2>
      <p>{description}</p>
      <button type="button" onClick={onConfirm}>{confirmLabel}</button>
      <button type="button" onClick={onClose}>Cancelar</button>
    </div>
  ) : null,
}));

describe("DemoListDetail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useDemo.mockReturnValue({
      lists: [{
        id: "market",
        name: "Mercado",
        emoji: "🛒",
        color: "mint",
        updatedAt: "",
        members: [{ id: "local-demo-user", name: "Você", email: "demo@to-buy.local", role: "owner" }],
        categories: [{
          id: "produce",
          name: "Hortifruti",
          emoji: "🥑",
          items: [
            { id: "done", name: "Banana", emoji: "🍌", quantity: 2, checked: true },
            { id: "todo", name: "Maçã", emoji: "🍎", quantity: 3, checked: false },
          ],
        }],
      }],
      loading: false,
      createCategory: vi.fn(),
      createItem: vi.fn(),
      toggleItem: vi.fn(),
      deleteItem: vi.fn(),
      deleteCategory: vi.fn(),
      updateList: vi.fn(),
      updateMemberRole: vi.fn(),
      removeMember: vi.fn(),
      clearPurchasedItems: mocks.clearPurchasedItems,
    });
    mocks.clearPurchasedItems.mockResolvedValue(undefined);
  });

  it("shows a clear-purchased action only when there are checked items", () => {
    render(<DemoListDetail listId="market" />);
    expect(screen.getByRole("button", { name: /Limpar comprados/ })).toBeInTheDocument();
  });

  it("asks for confirmation before clearing purchased items", async () => {
    render(<DemoListDetail listId="market" />);
    fireEvent.click(screen.getByRole("button", { name: /Limpar comprados/ }));
    expect(screen.getByRole("dialog")).toHaveTextContent("1 item comprado");
    fireEvent.click(screen.getByRole("button", { name: "Limpar itens comprados" }));
    expect(mocks.clearPurchasedItems).toHaveBeenCalledWith("market");
  });
});
