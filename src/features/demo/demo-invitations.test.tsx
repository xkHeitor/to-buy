import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DemoInvitations } from "./demo-invitations";

const mocks = vi.hoisted(() => ({
  createInvitation: vi.fn(),
  acceptInvitation: vi.fn(),
  declineInvitation: vi.fn(),
  useDemo: vi.fn(),
}));

vi.mock("./demo-provider", () => ({ useDemo: mocks.useDemo }));
vi.mock("@/features/auth/components/auth-gate", () => ({ useAuthUser: () => null }));

describe("DemoInvitations", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useDemo.mockReturnValue({
      lists: [{
        id: "market",
        name: "Mercado",
        emoji: "🛒",
        color: "mint",
        categories: [],
        members: [{ id: "local-demo-user", name: "Você", email: "demo@to-buy.local", role: "owner" }],
      }],
      invitations: [],
      createInvitation: mocks.createInvitation,
      acceptInvitation: mocks.acceptInvitation,
      declineInvitation: mocks.declineInvitation,
    });
  });

  it("prevents duplicate submissions while an invitation request is pending", async () => {
    let finishRequest!: () => void;
    mocks.createInvitation.mockImplementationOnce(() => new Promise<void>((resolve) => { finishRequest = resolve; }));
    render(<DemoInvitations />);

    fireEvent.change(screen.getByRole("textbox", { name: "E-mail" }), {
      target: { value: "friend@example.com" },
    });
    const form = screen.getByRole("button", { name: "Criar convite" }).closest("form");
    if (!form) throw new Error("Invitation form not found");

    fireEvent.submit(form);
    fireEvent.submit(form);

    expect(mocks.createInvitation).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Enviando convite..." })).toBeDisabled();

    finishRequest();
    expect(await screen.findByRole("status")).toHaveTextContent("Convite criado!");
  });
});
