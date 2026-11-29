import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DemoLists } from "./demo-lists";

const mocks = vi.hoisted(() => ({
  createList: vi.fn(),
  deleteList: vi.fn(),
  useDemo: vi.fn(),
}));

vi.mock("./demo-provider", () => ({
  useDemo: mocks.useDemo,
}));

vi.mock("@/features/auth/components/auth-gate", () => ({
  useAuthUser: () => null,
}));

describe("DemoLists", () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.setAttribute("open", "");
    };
    HTMLDialogElement.prototype.close = function close() {
      this.removeAttribute("open");
    };
    vi.clearAllMocks();
    mocks.useDemo.mockReturnValue({
      lists: [],
      createList: mocks.createList,
      deleteList: mocks.deleteList,
      loading: false,
    });
    mocks.createList.mockResolvedValue("new-list");
  });

  it("selects a color and creates the list with that color", async () => {
    render(<DemoLists />);

    fireEvent.click(screen.getByRole("button", { name: "+ Nova lista" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Nome da lista" }), {
      target: { value: "Compras do mês" },
    });

    const coral = screen.getByRole("radio", { name: "Cor Coral" });
    fireEvent.click(coral);

    expect(coral).toHaveAttribute("aria-checked", "true");
    expect(coral.querySelector("span")).toHaveStyle({ backgroundColor: "var(--pastel-coral)" });
    expect(screen.getByRole("radio", { name: "Cor Menta" })).toHaveAttribute("aria-checked", "false");

    fireEvent.click(screen.getByRole("button", { name: "Criar lista" }));

    await waitFor(() => {
      expect(mocks.createList).toHaveBeenCalledWith("Compras do mês", "🛒", "coral");
    });
    expect(screen.queryByRole("heading", { name: "Criar uma lista" })).not.toBeInTheDocument();
  });

  it("disables repeated list creation while the first request is pending", async () => {
    let finishCreation!: (id: string) => void;
    mocks.createList.mockImplementationOnce(() => new Promise<string>((resolve) => { finishCreation = resolve; }));
    render(<DemoLists />);

    fireEvent.click(screen.getByRole("button", { name: "+ Nova lista" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Nome da lista" }), {
      target: { value: "Lista única" },
    });
    const form = screen.getByRole("heading", { name: "Criar uma lista" }).closest("form");
    if (!form) throw new Error("List form not found");

    fireEvent.submit(form);
    fireEvent.submit(form);

    expect(mocks.createList).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Criando..." })).toBeDisabled();

    finishCreation("new-list");
    await waitFor(() => expect(screen.queryByRole("heading", { name: "Criar uma lista" })).not.toBeInTheDocument());
  });

  it("keeps the form open and shows an error when creation fails", async () => {
    mocks.createList.mockRejectedValueOnce(new Error("firestore unavailable"));
    render(<DemoLists />);

    fireEvent.click(screen.getByRole("button", { name: "+ Nova lista" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Nome da lista" }), {
      target: { value: "Lista com erro" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Criar lista" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível criar a lista. Confira sua conexão e as regras do Firestore.",
    );
    expect(screen.getByRole("heading", { name: "Criar uma lista" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Nome da lista" })).toHaveValue("Lista com erro");
  });

  it("keeps the delete confirmation open when the server rejects deletion", async () => {
    mocks.deleteList.mockRejectedValueOnce(new Error("permission denied"));
    mocks.useDemo.mockReturnValue({
      lists: [{
        id: "market",
        name: "Mercado",
        emoji: "🛒",
        color: "mint",
        categories: [],
        members: [{ id: "local-demo-user", name: "Você", email: "demo@to-buy.local", role: "owner" }],
      }],
      createList: mocks.createList,
      deleteList: mocks.deleteList,
      loading: false,
    });
    render(<DemoLists />);

    fireEvent.click(screen.getByRole("button", { name: "Excluir lista" }));
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Mercado" } });
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Excluir lista" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível excluir a lista. Ela continua disponível.",
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Mercado/ })).toBeInTheDocument();
    expect(mocks.deleteList).toHaveBeenCalledWith("market");
  });
});
