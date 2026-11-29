import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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

const baseList = {
  id: "market",
  name: "Mercado",
  emoji: "🛒",
  color: "mint",
  categories: [],
  members: [{ id: "local-demo-user", name: "Você", email: "demo@to-buy.local", role: "owner" as const }],
};

function invitation(overrides: Record<string, unknown> = {}) {
  return {
    id: "invite-1",
    listId: "market",
    email: "friend@example.com",
    role: "viewer" as const,
    status: "pending" as const,
    direction: "received" as const,
    listName: "Mercado da semana",
    listEmoji: "🛒",
    inviterName: "Ana",
    inviterEmail: "ana@example.com",
    createdAt: new Date().toISOString(),
    ...overrides,
  };
}

describe("DemoInvitations", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.useDemo.mockReturnValue({
      lists: [baseList],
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

  it("explains when the invited person is already a list member", async () => {
    mocks.createInvitation.mockRejectedValueOnce(new Error("already-member"));
    render(<DemoInvitations />);

    fireEvent.change(screen.getByRole("textbox", { name: "E-mail" }), {
      target: { value: "friend@example.com" },
    });
    const form = screen.getByRole("button", { name: "Criar convite" }).closest("form");
    if (!form) throw new Error("Invitation form not found");
    fireEvent.submit(form);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Essa pessoa já participa desta lista.",
    );
  });

  it("shows sender, list and read-only permission for received invitations", () => {
    mocks.useDemo.mockReturnValue({
      lists: [baseList],
      invitations: [invitation()],
      createInvitation: mocks.createInvitation,
      acceptInvitation: mocks.acceptInvitation,
      declineInvitation: mocks.declineInvitation,
    });
    render(<DemoInvitations />);

    expect(screen.getByRole("heading", { name: "Mercado da semana" })).toBeInTheDocument();
    expect(screen.getByText(/Enviado por/)).toHaveTextContent("Ana");
    expect(screen.getByText(/ana@example.com/)).toBeInTheDocument();
    expect(screen.getByText("◉ Leitor · somente visualização")).toBeInTheDocument();
  });

  it("shows the recipient and editor permission in sent invitations", () => {
    mocks.useDemo.mockReturnValue({
      lists: [baseList],
      invitations: [invitation({ id: "sent-1", direction: "sent", role: "editor" })],
      createInvitation: mocks.createInvitation,
      acceptInvitation: mocks.acceptInvitation,
      declineInvitation: mocks.declineInvitation,
    });
    render(<DemoInvitations />);

    fireEvent.click(screen.getByRole("tab", { name: /Enviados/ }));
    expect(screen.getByText(/Enviado para/)).toHaveTextContent("friend@example.com");
    expect(screen.getByText("✎ Editor · pode editar")).toBeInTheDocument();
  });

  it("filters to the last 15 days by default and can show the full history", async () => {
    mocks.useDemo.mockReturnValue({
      lists: [baseList],
      invitations: [
        invitation({ id: "recent", listName: "Convite recente" }),
        invitation({ id: "old", listName: "Convite antigo", createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString() }),
      ],
      createInvitation: mocks.createInvitation,
      acceptInvitation: mocks.acceptInvitation,
      declineInvitation: mocks.declineInvitation,
    });
    render(<DemoInvitations />);

    expect(screen.getByRole("heading", { name: "Convite recente" })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole("heading", { name: "Convite antigo" })).not.toBeInTheDocument();
    });
    fireEvent.change(screen.getByRole("combobox", { name: "Período dos convites" }), { target: { value: "all" } });
    expect(screen.getByRole("heading", { name: "Convite antigo" })).toBeInTheDocument();
  });

  it("paginates invitation cards in small groups", () => {
    mocks.useDemo.mockReturnValue({
      lists: [baseList],
      invitations: Array.from({ length: 7 }, (_, index) => invitation({ id: `invite-${index}`, listName: `Lista ${index + 1}` })),
      createInvitation: mocks.createInvitation,
      acceptInvitation: mocks.acceptInvitation,
      declineInvitation: mocks.declineInvitation,
    });
    render(<DemoInvitations />);

    expect(screen.getByRole("heading", { name: "Lista 1" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Lista 5" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Lista 6" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Próxima" }));
    expect(screen.getByRole("heading", { name: "Lista 6" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Lista 7" })).toBeInTheDocument();
  });
});
