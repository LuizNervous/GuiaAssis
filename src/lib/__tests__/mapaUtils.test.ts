import { describe, expect, it } from "vitest";
import {
  CENTRO_ASSIS,
  ICONES_SVG,
  calcularDistanciaMetros,
  chaveCategoria,
  criarHtmlPopup,
  escaparHtml,
  formatarDistancia,
  normalizarTexto,
  obterMetaCategoria,
} from "@/lib/mapaUtils";
import type { Ponto } from "@/types";

describe("mapaUtils", () => {
  it("normaliza acentos, maiúsculas e espaços", () => {
    expect(normalizarTexto("  Farmácias & Saúde  ")).toBe("farmacias & saude");
    expect(normalizarTexto(null)).toBe("");
  });

  it("resolve aliases de categoria vindos da URL", () => {
    expect(chaveCategoria("Postos")).toBe("posto");
    expect(chaveCategoria("Farmácias")).toBe("farmacia");
    expect(chaveCategoria("Postos de Saúde")).toBe("posto de saude");
    expect(chaveCategoria("Gastronomia")).toBe("gastronomia");
  });

  it("retorna metadados conhecidos e fallback para categoria desconhecida", () => {
    expect(obterMetaCategoria("posto").rotulo).toBe("Postos");
    const custom = obterMetaCategoria("Biblioteca");
    expect(custom.rotulo).toBe("Biblioteca");
    expect(custom.cor).toBe("#4f46e5");
  });

  it("fornece ícone e cor próprios para todas as categorias do Guia Assis", () => {
    const categorias = [
      "Órgãos Públicos",
      "Supermercados",
      "Educação",
      "Bancos e Cooperativas",
      "Hospedagem",
      "Igrejas",
    ];
    const cores = new Set<string>();

    for (const nome of categorias) {
      const meta = obterMetaCategoria(nome);
      expect(meta.svg).not.toBe(ICONES_SVG.padrao);
      expect(meta.cor).toMatch(/^#[0-9a-f]{6}$/i);
      cores.add(meta.cor);
    }

    expect(cores.size).toBe(categorias.length);
  });

  it("calcula distância Haversine com precisão razoável", () => {
    const zero = calcularDistanciaMetros(
      CENTRO_ASSIS[0],
      CENTRO_ASSIS[1],
      CENTRO_ASSIS[0],
      CENTRO_ASSIS[1],
    );
    expect(zero).toBe(0);

    // ~1 grau de latitude equivale a ~111,19 km
    const umGrau = calcularDistanciaMetros(-24, -53, -25, -53);
    expect(umGrau).toBeGreaterThan(110_000);
    expect(umGrau).toBeLessThan(112_000);
  });

  it("formata distâncias em metros e quilômetros com vírgula", () => {
    expect(formatarDistancia(350)).toBe("350 m");
    expect(formatarDistancia(1520)).toBe("1,5 km");
    expect(formatarDistancia(Number.NaN)).toBe("");
  });

  it("escapa caracteres HTML perigosos contra XSS no popup", () => {
    expect(escaparHtml('<script>alert("x")</script>')).toBe(
      "&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;",
    );

    const pontoMalicioso: Ponto = {
      id: 99,
      nome: '<img src=x onerror="alert(1)">',
      endereco: "Rua <b>Teste</b>",
      descricao: "Desc <script>x()</script>",
      imagem: "foto.jpg",
      id_categoria: 1,
      categoria_nome: "Turismo",
      latitude: -24.41,
      longitude: -53.52,
      media_nota: 4.5,
      total_avaliacoes: 2,
    };

    const html = criarHtmlPopup(pontoMalicioso);
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img src=x");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain('href="/servicos/99"');
  });

  it("exibe bairro, subcategoria e contatos escapados no popup quando preenchidos", () => {
    const pontoCompleto: Ponto = {
      id: 101,
      nome: "Padaria Central",
      endereco: "Av. Tupãssi, 120",
      descricao: "Pães artesanais",
      imagem: "padaria.jpg",
      id_categoria: 2,
      categoria_nome: "Gastronomia",
      latitude: -24.418,
      longitude: -53.521,
      media_nota: 4.9,
      total_avaliacoes: 12,
      bairro: "Centro",
      subcategoria: "Padaria",
      telefone: "(44) 3528-0001",
      whatsapp: "(44) 99988-0001",
    };

    const html = criarHtmlPopup(pontoCompleto);
    expect(html).toContain("Centro");
    expect(html).toContain("Padaria");
    expect(html).toContain('href="tel:+554435280001"');
    expect(html).toContain('href="https://wa.me/5544999880001"');
  });
});
