"use client";

import Script from "next/script";
import { useEffect, useRef } from "react";
import { useConsent } from "@/contexts/ConsentContext";

export function WidgetsExternos() {
  const { permiteTerceiros } = useConsent();
  const tradutorIniciado = useRef(false);
  const vlibrasIniciado = useRef(false);

  useEffect(() => {
    const inicializarTradutor = () => {
      const elemento = document.getElementById("google_translate_element");
      if (
        !elemento ||
        tradutorIniciado.current ||
        !window.google?.translate?.TranslateElement
      ) {
        return;
      }
      new window.google.translate.TranslateElement(
        {
          pageLanguage: "pt",
          autoDisplay: false,
        },
        "google_translate_element",
      );
      tradutorIniciado.current = true;
    };

    window.googleTranslateElementInit = inicializarTradutor;

    if (permiteTerceiros && window.google?.translate?.TranslateElement) {
      inicializarTradutor();
    }
  }, [permiteTerceiros]);

  return (
    <>
      {/* Container exigido pelo plugin oficial VLibras (recurso assistivo essencial) */}
      <div {...{ vw: "" }} className="enabled">
        <div {...{ "vw-access-button": "" }} className="active" />
        <div {...{ "vw-plugin-wrapper": "" }}>
          <div className="vw-plugin-top-wrapper" />
        </div>
      </div>

      <Script
        src="https://vlibras.gov.br/app/vlibras-plugin.js"
        strategy="lazyOnload"
        onLoad={() => {
          if (!vlibrasIniciado.current && window.VLibras?.Widget) {
            new window.VLibras.Widget("https://vlibras.gov.br/app");
            vlibrasIniciado.current = true;
          }
        }}
      />

      {permiteTerceiros && (
        <Script
          src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
          strategy="lazyOnload"
        />
      )}
    </>
  );
}
