import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { BotaoPreferenciasCookies } from "@/components/BotaoPreferenciasCookies";
import { CookieConsentBanner } from "@/components/CookieConsentBanner";
import { ConsentProvider, useConsent } from "@/contexts/ConsentContext";

function IndicadorTerceiros() {
  const { permiteTerceiros, preferencia } = useConsent();
  return (
    <div>
      <span data-testid="terceiros">{String(permiteTerceiros)}</span>
      <span data-testid="pref">{String(preferencia)}</span>
    </div>
  );
}

describe("Consentimento LGPD (CookieConsentBanner)", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("exibe o banner na primeira visita e bloqueia terceiros ao escolher Apenas essenciais", () => {
    render(
      <ConsentProvider>
        <IndicadorTerceiros />
        <CookieConsentBanner />
        <BotaoPreferenciasCookies />
      </ConsentProvider>,
    );

    expect(screen.getByText("Sua privacidade no Guia Assis")).toBeInTheDocument();
    expect(screen.getByTestId("terceiros")).toHaveTextContent("false");

    fireEvent.click(screen.getByRole("button", { name: "Apenas essenciais" }));

    expect(
      screen.queryByText("Sua privacidade no Guia Assis"),
    ).not.toBeInTheDocument();
    expect(screen.getByTestId("terceiros")).toHaveTextContent("false");
    expect(screen.getByTestId("pref")).toHaveTextContent("essenciais");
    expect(window.localStorage.getItem("consentimento_cookies_v1")).toBe(
      "essenciais",
    );
  });

  it("permite reabrir preferências e aceitar todos os recursos opcionais", () => {
    window.localStorage.setItem("consentimento_cookies_v1", "essenciais");

    render(
      <ConsentProvider>
        <IndicadorTerceiros />
        <CookieConsentBanner />
        <BotaoPreferenciasCookies />
      </ConsentProvider>,
    );

    expect(
      screen.queryByText("Sua privacidade no Guia Assis"),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Preferências de cookies" }),
    );
    expect(screen.getByText("Sua privacidade no Guia Assis")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Aceitar todos" }));

    expect(screen.getByTestId("terceiros")).toHaveTextContent("true");
    expect(window.localStorage.getItem("consentimento_cookies_v1")).toBe(
      "todos",
    );
  });
});
