import { describe, expect, it } from "vitest";
import { sanitizarDestinoPosLogin } from "@/lib/redirecionamento";

describe("sanitizarDestinoPosLogin", () => {
  it("retorna o destino padrão quando next é vazio ou indefinido", () => {
    expect(sanitizarDestinoPosLogin(null)).toBe("/servicos");
    expect(sanitizarDestinoPosLogin(undefined)).toBe("/servicos");
    expect(sanitizarDestinoPosLogin("   ", "/mapa")).toBe("/mapa");
  });

  it("aceita rotas internas relativas válidas", () => {
    expect(sanitizarDestinoPosLogin("/perfil")).toBe("/perfil");
    expect(sanitizarDestinoPosLogin("/admin?aba=pontos")).toBe(
      "/admin?aba=pontos",
    );
    expect(sanitizarDestinoPosLogin("  /servicos/42#avaliacoes  ")).toBe(
      "/servicos/42#avaliacoes",
    );
  });

  it("bloqueia URLs externas, protocol-relative e barras invertidas (open redirect)", () => {
    expect(sanitizarDestinoPosLogin("https://evil.com")).toBe("/servicos");
    expect(sanitizarDestinoPosLogin("http://evil.com/perfil")).toBe("/servicos");
    expect(sanitizarDestinoPosLogin("//evil.com")).toBe("/servicos");
    expect(sanitizarDestinoPosLogin("/\\evil.com")).toBe("/servicos");
    expect(sanitizarDestinoPosLogin("javascript:alert(1)")).toBe("/servicos");
  });

  it("evita loop redirecionando de volta para /login", () => {
    expect(sanitizarDestinoPosLogin("/login")).toBe("/servicos");
    expect(sanitizarDestinoPosLogin("/login?next=/admin")).toBe("/servicos");
  });
});
