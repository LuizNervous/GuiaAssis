import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { buscarPontoPorId } from "@/lib/api";
import { urlImagemPonto } from "@/lib/imagens";
import type { Ponto } from "@/types";

export const alt = "Detalhes do local no Guia Assis";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

async function carregarLogoDataUri(): Promise<string | null> {
  try {
    const buffer = await readFile(
      join(process.cwd(), "public", "imagens", "icon-192.png"),
    );
    return `data:image/png;base64,${buffer.toString("base64")}`;
  } catch {
    return null;
  }
}

async function carregarFotoPontoDataUri(
  imagem: string | null,
): Promise<string | null> {
  if (!imagem) return null;
  const url = urlImagemPonto(imagem);

  try {
    if (/^https?:\/\//i.test(url)) {
      // Solicita JPEG quando for ImageKit para compatibilidade total com Satori
      const urlCompat =
        url.includes("ik.imagekit.io") && !url.includes("tr=")
          ? `${url}${url.includes("?") ? "&" : "?"}tr=w-520,h-520,f-jpg,q-80`
          : url;

      const resp = await fetch(urlCompat, {
        signal: AbortSignal.timeout(4000),
      });
      if (!resp.ok) return null;
      const tipo = (resp.headers.get("content-type") || "").toLowerCase();
      if (
        !tipo.includes("image/jpeg") &&
        !tipo.includes("image/jpg") &&
        !tipo.includes("image/png")
      ) {
        return null;
      }
      const bytes = await resp.arrayBuffer();
      if (bytes.byteLength === 0 || bytes.byteLength > 2_500_000) return null;
      const mime = tipo.includes("png") ? "image/png" : "image/jpeg";
      return `data:${mime};base64,${Buffer.from(bytes).toString("base64")}`;
    }

    const caminhoLocal = join(
      process.cwd(),
      "public",
      url.replace(/^\/+/, ""),
    );
    const extensao = caminhoLocal.toLowerCase();
    if (
      !extensao.endsWith(".png") &&
      !extensao.endsWith(".jpg") &&
      !extensao.endsWith(".jpeg")
    ) {
      return null;
    }
    const buffer = await readFile(caminhoLocal);
    const mime = extensao.endsWith(".png") ? "image/png" : "image/jpeg";
    return `data:${mime};base64,${buffer.toString("base64")}`;
  } catch {
    return null;
  }
}

function truncar(texto: string, max: number): string {
  const limpo = texto.trim();
  return limpo.length > max ? `${limpo.slice(0, max - 1).trimEnd()}…` : limpo;
}

export default async function OpenGraphImage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let ponto: Ponto | null = null;
  try {
    ponto = await buscarPontoPorId(id, 300);
  } catch {
    ponto = null;
  }

  const [logoDataUri, fotoDataUri] = await Promise.all([
    carregarLogoDataUri(),
    ponto ? carregarFotoPontoDataUri(ponto.imagem) : Promise.resolve(null),
  ]);

  const nome = truncar(ponto?.nome || "Guia de Serviços", 54);
  const categoria = truncar(ponto?.categoria_nome || "Assis Chateaubriand", 28);
  const endereco = truncar(
    ponto?.endereco || "Assis Chateaubriand, Paraná",
    68,
  );
  const totalAv = Number(ponto?.total_avaliacoes || 0);
  const mediaNota = Number(ponto?.media_nota || 0);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "row",
          alignItems: "stretch",
          justifyContent: "space-between",
          padding: "48px 56px",
          background:
            "linear-gradient(135deg, #0b162c 0%, #122549 55%, #1d3f7a 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        {/* Coluna esquerda: informações do local */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: fotoDataUri ? "61%" : "100%",
            paddingRight: fotoDataUri ? "36px" : "0px",
          }}
        >
          {/* Marca */}
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            {logoDataUri && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoDataUri}
                alt="Guia Assis"
                width={52}
                height={52}
                style={{
                  borderRadius: "14px",
                  border: "2px solid rgba(255,255,255,0.22)",
                }}
              />
            )}
            <div style={{ display: "flex", flexDirection: "column" }}>
              <span
                style={{
                  fontSize: "24px",
                  fontWeight: 700,
                  color: "#ffffff",
                  letterSpacing: "-0.02em",
                }}
              >
                Guia Assis
              </span>
              <span style={{ fontSize: "16px", color: "#93c5fd" }}>
                Assis Chateaubriand · PR
              </span>
            </div>
          </div>

          {/* Conteúdo principal */}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "18px",
              marginTop: "20px",
              marginBottom: "20px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <span
                style={{
                  backgroundColor: "rgba(96, 165, 250, 0.22)",
                  border: "1px solid rgba(147, 197, 253, 0.45)",
                  color: "#dbeafe",
                  padding: "8px 18px",
                  borderRadius: "999px",
                  fontSize: "20px",
                  fontWeight: 700,
                }}
              >
                {categoria}
              </span>
              {totalAv > 0 && mediaNota > 0 && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    backgroundColor: "rgba(255, 255, 255, 0.12)",
                    color: "#fde68a",
                    padding: "8px 16px",
                    borderRadius: "999px",
                    fontSize: "20px",
                    fontWeight: 700,
                  }}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="#fbbf24"
                  >
                    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                  </svg>
                  <span>
                    {mediaNota.toFixed(1)} ({totalAv})
                  </span>
                </div>
              )}
            </div>

            <div
              style={{
                fontSize: "52px",
                fontWeight: 800,
                lineHeight: 1.12,
                letterSpacing: "-0.03em",
                color: "#ffffff",
              }}
            >
              {nome}
            </div>

            <div
              style={{
                fontSize: "24px",
                lineHeight: 1.35,
                color: "#cbd5e1",
              }}
            >
              {endereco}
            </div>
          </div>

          {/* Rodapé */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderTop: "1px solid rgba(255,255,255,0.16)",
              paddingTop: "18px",
              fontSize: "18px",
              color: "#93c5fd",
            }}
          >
            <span>Veja rotas, mapa interativo e avaliações</span>
            <span style={{ color: "#e2e8f0", fontWeight: 600 }}>
              guiaassis.vercel.app
            </span>
          </div>
        </div>

        {/* Coluna direita: foto do local */}
        {fotoDataUri && (
          <div
            style={{
              display: "flex",
              width: "39%",
              height: "100%",
              borderRadius: "24px",
              overflow: "hidden",
              border: "2px solid rgba(255,255,255,0.18)",
              backgroundColor: "#0f172a",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={fotoDataUri}
              alt={nome}
              width={440}
              height={534}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
              }}
            />
          </div>
        )}
      </div>
    ),
    { ...size },
  );
}
