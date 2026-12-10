"use client";

import Script from "next/script";
import { useEffect, useRef } from "react";

export function WidgetsExternos() {
  const tradutorIniciado = useRef(false);
  const vlibrasIniciado = useRef(false);

  useEffect(() => {
    window.googleTranslateElementInit = () => {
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
  }, []);

  return (
    <>
      {/* Container exigido pelo plugin oficial VLibras */}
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

      <Script
        src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
        strategy="lazyOnload"
      />
    </>
  );
}
