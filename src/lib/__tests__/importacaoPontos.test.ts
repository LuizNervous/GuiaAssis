import { describe, expect, it } from "vitest";
import {
  distanciaMetros,
  parsearArquivoImportacao,
  prepararLoteImportacao,
} from "@/lib/importacaoPontos";
import type { Categoria, Ponto } from "@/types";

const CATEGORIAS_MOCK: Categoria[] = [
  { id: 1, nome: "Turismo" },
  { id: 2, nome: "Educação" },
];

const PONTOS_EXISTENTES_MOCK: Ponto[] = [
  {
    id: 10,
    nome: "Praça dos Pioneiros",
    endereco: "Avenida Tupãssi",
    descricao: "Praça central",
    imagem: null,
    id_categoria: 1,
    categoria_nome: "Turismo",
    latitude: -24.406,
    longitude: -53.512,
    media_nota: 4.8,
    total_avaliacoes: 5,
  },
];

describe("importacaoPontos", () => {
  it("parseia JSON em array corretamente", () => {
    const json = JSON.stringify([
      {
        nome: "IFPR Campus Assis Chateaubriand",
        categoria: "Educação",
        endereco: "Av. Cívica, 475",
        descricao: "Instituto Federal",
        latitude: -24.402664,
        longitude: -53.507349,
      },
    ]);

    const res = parsearArquivoImportacao(json);
    expect(res).toHaveLength(1);
    expect(res[0].nome).toBe("IFPR Campus Assis Chateaubriand");
    expect(res[0].latitude).toBe(-24.402664);
  });

  it("parseia CSV com ponto e vírgula e BOM corretamente", () => {
    const csv =
      '\uFEFFnome;categoria;endereco;descricao;latitude;longitude\n"Querência Hotel";Hospedagem;"Rua General Osório, 50";"Hotel central";-24.410194;-53.521392';

    const res = parsearArquivoImportacao(csv);
    expect(res).toHaveLength(1);
    expect(res[0].nome).toBe("Querência Hotel");
    expect(res[0].endereco).toBe("Rua General Osório, 50");
    expect(res[0].telefone).toBeNull();
    expect(res[0].bairro).toBeNull();
  });

  it("suporta os campos opcionais da Fase 3 em JSON e CSV com null quando vazios", () => {
    const json = JSON.stringify([
      {
        nome: "Pizzaria Forno Quente",
        categoria: "Gastronomia",
        subcategoria: "Pizzaria",
        bairro: "Centro",
        endereco: "Av. Tupãssi, 500",
        telefone: "(44) 3528-1111",
        whatsapp: "(44) 99999-1111",
        horario_funcionamento: "Ter a Dom: 18:30–23:30",
        site_ou_instagram: "@fornoquente",
        latitude: -24.418,
        longitude: -53.521,
      },
    ]);

    const brutosJson = parsearArquivoImportacao(json);
    const preparados = prepararLoteImportacao(
      brutosJson,
      PONTOS_EXISTENTES_MOCK,
      CATEGORIAS_MOCK,
    );
    expect(preparados[0].subcategoria).toBe("Pizzaria");
    expect(preparados[0].bairro).toBe("Centro");
    expect(preparados[0].telefone).toBe("(44) 3528-1111");
    expect(preparados[0].whatsapp).toBe("(44) 99999-1111");
    expect(preparados[0].horarioFuncionamento).toBe("Ter a Dom: 18:30–23:30");
    expect(preparados[0].siteOuInstagram).toBe("@fornoquente");

    const csv =
      "nome;categoria;endereco;latitude;longitude;bairro;subcategoria;telefone;whatsapp\nIgreja Matriz;Igrejas;Praça do Carmo;-24.418;-53.521;Centro;Católica;;";
    const brutosCsv = parsearArquivoImportacao(csv);
    expect(brutosCsv[0].bairro).toBe("Centro");
    expect(brutosCsv[0].subcategoria).toBe("Católica");
    expect(brutosCsv[0].telefone).toBeNull();
    expect(brutosCsv[0].whatsapp).toBeNull();
  });

  it("detecta duplicata com ponto existente e mapeia categoria sem acento", () => {
    const preparados = prepararLoteImportacao(
      [
        {
          nome: "Praca dos Pioneiros",
          categoria: "Turismo",
          endereco: "Av. Tupãssi",
          latitude: -24.40605,
          longitude: -53.51205,
        },
        {
          nome: "IFPR Campus Assis",
          categoria: "Educacao",
          endereco: "Av. Cívica, 475",
          latitude: -24.402664,
          longitude: -53.507349,
        },
      ],
      PONTOS_EXISTENTES_MOCK,
      CATEGORIAS_MOCK,
    );

    expect(preparados[0].duplicataDe).toBe("Praça dos Pioneiros");
    expect(preparados[0].selecionado).toBe(false);

    expect(preparados[1].duplicataDe).toBeNull();
    expect(preparados[1].idCategoriaMapeada).toBe(2);
    expect(preparados[1].selecionado).toBe(true);
  });

  it("calcula distância aproximada em metros entre coordenadas", () => {
    const dist = distanciaMetros(-24.4044, -53.5103, -24.4044, -53.5103);
    expect(dist).toBe(0);
    const distMaior = distanciaMetros(-24.4044, -53.5103, -24.4054, -53.5103);
    expect(distMaior).toBeGreaterThan(100);
    expect(distMaior).toBeLessThan(120);
  });
});
