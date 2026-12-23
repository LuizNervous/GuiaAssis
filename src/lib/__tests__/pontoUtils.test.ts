import { describe, expect, it } from "vitest";
import {
  EMAIL_COLABORACAO,
  extrairFaixasHorario,
  montarTextoSugestao,
  normalizarSiteOuInstagram,
  normalizarTelefoneHref,
  normalizarWhatsappHref,
  selecionarLocaisRelacionados,
  sugerirSubcategoriasParaCategoria,
} from "@/lib/pontoUtils";
import type { Ponto } from "@/types";

function criarPonto(parcial: Partial<Ponto> & { id: number; nome: string }): Ponto {
  return {
    endereco: "Av. Tupãssi, 100",
    descricao: null,
    imagem: null,
    id_categoria: 1,
    categoria_nome: "Gastronomia",
    latitude: -24.4183,
    longitude: -53.521,
    media_nota: 4.5,
    total_avaliacoes: 3,
    ...parcial,
  };
}

describe("pontoUtils", () => {
  it("normaliza telefones locais, 0800 e emergências para links tel:", () => {
    expect(normalizarTelefoneHref("(44) 3528-1234")).toBe("tel:+554435281234");
    expect(normalizarTelefoneHref("0800 51 00 116")).toBe("tel:08005100116");
    expect(normalizarTelefoneHref("192")).toBe("tel:192");
    expect(normalizarTelefoneHref("   ")).toBeNull();
    expect(normalizarTelefoneHref(null)).toBeNull();
  });

  it("normaliza WhatsApp com DDI 55 e mensagem amigável", () => {
    const href = normalizarWhatsappHref("(44) 99988-7766", "Padaria Central");
    expect(href).toContain("https://wa.me/5544999887766?text=");
    expect(decodeURIComponent(href || "")).toContain("Padaria Central");
    expect(normalizarWhatsappHref("123")).toBeNull();
  });

  it("normaliza @instagram e URLs externas bloqueando esquemas perigosos", () => {
    const ig = normalizarSiteOuInstagram("@guia.assis");
    expect(ig).toEqual({
      href: "https://www.instagram.com/guia.assis/",
      rotulo: "Instagram",
      exibicao: "@guia.assis",
      ehInstagram: true,
    });

    const igUrl = normalizarSiteOuInstagram("instagram.com/prefeituraassis");
    expect(igUrl?.ehInstagram).toBe(true);
    expect(igUrl?.exibicao).toBe("@prefeituraassis");

    const site = normalizarSiteOuInstagram("www.assischateaubriand.pr.gov.br");
    expect(site).toEqual({
      href: "https://www.assischateaubriand.pr.gov.br/",
      rotulo: "Site oficial",
      exibicao: "assischateaubriand.pr.gov.br",
      ehInstagram: false,
    });

    expect(normalizarSiteOuInstagram("javascript:alert(1)")).toBeNull();
    expect(normalizarSiteOuInstagram("data:text/html,<h1>x</h1>")).toBeNull();
    expect(normalizarSiteOuInstagram("")).toBeNull();
  });

  it("separa faixas de horário por pipe, ponto e vírgula ou quebra de linha", () => {
    expect(
      extrairFaixasHorario("Seg a Sex: 08:00–18:00 | Sáb: 08:00–12:00"),
    ).toEqual(["Seg a Sex: 08:00–18:00", "Sáb: 08:00–12:00"]);
    expect(extrairFaixasHorario(null)).toEqual([]);
  });

  it("prioriza locais próximos da mesma categoria, subcategoria e bairro", () => {
    const atual = criarPonto({
      id: 1,
      nome: "Pizzaria Central",
      categoria_nome: "Gastronomia",
      subcategoria: "Pizzaria",
      bairro: "Centro",
      latitude: -24.418,
      longitude: -53.521,
    });

    const lista: Ponto[] = [
      atual,
      criarPonto({
        id: 2,
        nome: "Farmácia Vizinha",
        categoria_nome: "Farmácia",
        bairro: "Centro",
        latitude: -24.4181,
        longitude: -53.5211,
      }),
      criarPonto({
        id: 3,
        nome: "Pizzaria do Bairro",
        categoria_nome: "Gastronomia",
        subcategoria: "Pizzaria",
        bairro: "Centro",
        latitude: -24.419,
        longitude: -53.5215,
      }),
      criarPonto({
        id: 4,
        nome: "Restaurante Distante",
        categoria_nome: "Gastronomia",
        subcategoria: "Restaurante",
        bairro: "Bragantina",
        latitude: -24.5,
        longitude: -53.6,
      }),
    ];

    const relacionados = selecionarLocaisRelacionados(atual, lista, 3);
    expect(relacionados).toHaveLength(3);
    expect(relacionados[0].ponto.id).toBe(3);
    expect(relacionados[0].mesmaCategoria).toBe(true);
    expect(relacionados[0].mesmoBairro).toBe(true);
    expect(relacionados.some((r) => r.ponto.id === 1)).toBe(false);
  });

  it("gera mailto estruturado para correção e novo local", () => {
    const res = montarTextoSugestao({
      tipo: "correcao",
      id_ponto: 42,
      nome: "Igreja Matriz",
      bairro: "Centro",
      subcategoria: "Católica",
      mensagem: "Novo horário de missas aos domingos.",
    });

    expect(res.mailtoHref).toContain(`mailto:${EMAIL_COLABORACAO}`);
    expect(res.assunto).toContain("Igreja Matriz");
    expect(res.assunto).toContain("#42");
    expect(res.corpo).toContain("ID do local: #42");
    expect(res.corpo).toContain("Bairro: Centro");
    expect(res.corpo).toContain("Subcategoria: Católica");
  });

  it("retorna sugestões de subcategoria por categoria conhecida", () => {
    expect(sugerirSubcategoriasParaCategoria("Igrejas")).toContain("Católica");
    expect(sugerirSubcategoriasParaCategoria("Gastronomia")).toContain("Pizzaria");
    expect(sugerirSubcategoriasParaCategoria("Educação")).toContain(
      "Colégio Estadual",
    );
    expect(sugerirSubcategoriasParaCategoria("Desconhecida")).toEqual([]);
  });
});
