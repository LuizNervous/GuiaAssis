import { obterMetaCategoria } from "@/lib/mapaUtils";

interface IconeCategoriaProps {
  categoria?: string | null;
  tamanho?: "sm" | "md" | "lg";
  variante?: "soft" | "solid";
  className?: string;
}

const TAMANHOS_ICONE = {
  sm: "h-5 w-5 rounded-md [&>svg]:h-3 [&>svg]:w-3",
  md: "h-8 w-8 rounded-xl [&>svg]:h-4 [&>svg]:w-4",
  lg: "h-10 w-10 rounded-xl [&>svg]:h-[18px] [&>svg]:w-[18px]",
} as const;

export function IconeCategoria({
  categoria,
  tamanho = "md",
  variante = "soft",
  className = "",
}: IconeCategoriaProps) {
  const meta = obterMetaCategoria(categoria);

  const estilo =
    variante === "solid"
      ? { backgroundColor: meta.cor, color: "#ffffff" }
      : {
          backgroundColor: meta.bg,
          color: meta.cor,
          boxShadow: `inset 0 0 0 1px ${meta.cor}26`,
        };

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center ${TAMANHOS_ICONE[tamanho]} ${className}`}
      style={estilo}
      dangerouslySetInnerHTML={{ __html: meta.svg }}
    />
  );
}

interface BadgeCategoriaProps {
  categoria?: string | null;
  rotulo?: string;
  variante?: "soft" | "overlay";
  className?: string;
}

export function BadgeCategoria({
  categoria,
  rotulo,
  variante = "soft",
  className = "",
}: BadgeCategoriaProps) {
  const meta = obterMetaCategoria(categoria);
  const texto = rotulo || categoria?.trim() || meta.rotulo;

  if (variante === "overlay") {
    return (
      <span
        className={`inline-flex max-w-[calc(100%-3.5rem)] items-center gap-1.5 rounded-lg bg-surface/94 py-1 pr-2.5 pl-1.5 text-xs font-semibold text-ink shadow-sm ring-1 ring-black/5 backdrop-blur-sm ${className}`}
      >
        <span
          aria-hidden="true"
          className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-white [&>svg]:h-3 [&>svg]:w-3"
          style={{ backgroundColor: meta.cor }}
          dangerouslySetInnerHTML={{ __html: meta.svg }}
        />
        <span className="truncate">{texto}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold whitespace-nowrap ${className}`}
      style={{
        backgroundColor: meta.bg,
        color: meta.cor,
        boxShadow: `inset 0 0 0 1px ${meta.cor}26`,
      }}
    >
      <span
        aria-hidden="true"
        className="inline-flex shrink-0 items-center justify-center [&>svg]:h-3.5 [&>svg]:w-3.5"
        dangerouslySetInnerHTML={{ __html: meta.svg }}
      />
      <span>{texto}</span>
    </span>
  );
}
