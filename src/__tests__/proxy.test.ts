import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "@/proxy";

describe("proxy de proteção de rotas", () => {
  it("redireciona para /login?next=... quando não há cookie access_token", () => {
    const req = new NextRequest("https://guiaassis.vercel.app/perfil?aba=favoritos");
    const res = proxy(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "https://guiaassis.vercel.app/login?next=%2Fperfil%3Faba%3Dfavoritos",
    );
  });

  it("redireciona /admin sem cookie preservando o caminho", () => {
    const req = new NextRequest("https://guiaassis.vercel.app/admin");
    const res = proxy(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "https://guiaassis.vercel.app/login?next=%2Fadmin",
    );
  });

  it("permite seguir quando o cookie access_token está presente", () => {
    const req = new NextRequest("https://guiaassis.vercel.app/admin", {
      headers: { cookie: "access_token=jwt-valido" },
    });
    const res = proxy(req);

    expect(res.status).toBe(200);
    expect(res.headers.get("x-middleware-next")).toBe("1");
  });
});
