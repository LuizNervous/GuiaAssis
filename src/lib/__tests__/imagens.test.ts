import { describe, expect, it } from "vitest";
import { urlFotoUsuario, urlImagemPonto } from "@/lib/imagens";

describe("urlImagemPonto", () => {
  it("retorna placeholder quando imagem está ausente", () => {
    expect(urlImagemPonto(null)).toBe("/imagens/placeholder.png");
    expect(urlImagemPonto(undefined)).toBe("/imagens/placeholder.png");
    expect(urlImagemPonto("")).toBe("/imagens/placeholder.png");
  });

  it("mantém URLs absolutas e caminhos iniciados com /", () => {
    expect(urlImagemPonto("https://ik.imagekit.io/demo/foto.jpg")).toBe(
      "https://ik.imagekit.io/demo/foto.jpg",
    );
    expect(urlImagemPonto("/imagens/Assis.png")).toBe("/imagens/Assis.png");
  });

  it("prefixa arquivos locais com /imagens/pontos/", () => {
    expect(urlImagemPonto("posto_petrobras.jpg")).toBe(
      "/imagens/pontos/posto_petrobras.jpg",
    );
  });
});

describe("urlFotoUsuario", () => {
  it("retorna avatar padrão quando foto está ausente", () => {
    expect(urlFotoUsuario(null)).toBe("/imagens/IUsuario.png");
    expect(urlFotoUsuario("")).toBe("/imagens/IUsuario.png");
  });

  it("mantém URLs remotas e prefixa nomes simples com /imagens/", () => {
    expect(urlFotoUsuario("https://lh3.googleusercontent.com/a/123")).toBe(
      "https://lh3.googleusercontent.com/a/123",
    );
    expect(urlFotoUsuario("avatar.webp")).toBe("/imagens/avatar.webp");
  });
});
