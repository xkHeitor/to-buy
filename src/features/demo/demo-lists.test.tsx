import { fireEvent, render, screen, waitFor } from "@testing-library/react";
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
    expect(screen.getByRole("radio", { name: "Cor Menta" })).toHaveAttribute("aria-checked", "false");

    fireEvent.click(screen.getByRole("button", { name: "Criar lista" }));

    await waitFor(() => {
      expect(mocks.createList).toHaveBeenCalledWith("Compras do mês", "🛒", "coral");
    });
    expect(screen.queryByRole("heading", { name: "Criar uma lista" })).not.toBeInTheDocument();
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
});
