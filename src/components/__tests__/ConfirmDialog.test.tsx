import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ConfirmDialog } from "@/components/ConfirmDialog";

describe("ConfirmDialog", () => {
  it("exibe título, descrição e aciona callbacks de confirmar e cancelar", () => {
    const onConfirmar = vi.fn();
    const onCancelar = vi.fn();

    render(
      <ConfirmDialog
        aberto
        titulo="Excluir avaliação?"
        descricao="Essa ação não pode ser desfeita."
        textoConfirmar="Excluir"
        perigoso
        onConfirmar={onConfirmar}
        onCancelar={onCancelar}
      />,
    );

    expect(screen.getByText("Excluir avaliação?")).toBeInTheDocument();
    expect(
      screen.getByText("Essa ação não pode ser desfeita."),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Excluir" }));
    expect(onConfirmar).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(onCancelar).toHaveBeenCalledTimes(1);
  });

  it("desabilita os botões e exibe estado de espera quando carregando=true", () => {
    render(
      <ConfirmDialog
        aberto
        titulo="Confirmar"
        carregando
        onConfirmar={vi.fn()}
        onCancelar={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "Cancelar" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Aguarde…" })).toBeDisabled();
  });
});
