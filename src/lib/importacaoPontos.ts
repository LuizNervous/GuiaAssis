import type { Categoria, Ponto } from "@/types";

export interface PontoImportacaoBruto {
  nome: string;
  categoria: string;
  endereco: string;
  descricao?: string;
  latitude: number | string;
  longitude: number | string;
  telefone?: string | null;
  whatsapp?: string | null;
  horario_funcionamento?: string | null;
  site_ou_instagram?: string | null;
  bairro?: string | null;
  subcategoria?: string | null;
  fonte?: string;
  precisao_coordenada?: string;
}

export interface ItemImportacaoPreparado {
  chaveInterna: string;
  nome: string;
  categoriaNomeOriginal: string;
  idCategoriaMapeada: number | null;
  endereco: string;
  descricao: string;
  latitude: number;
  longitude: number;
  telefone: string | null;
  whatsapp: string | null;
  horarioFuncionamento: string | null;
  siteOuInstagram: string | null;
  bairro: string | null;
  subcategoria: string | null;
  fonte: string;
  precisaoCoordenada: string;
  duplicataDe: string | null;
  erros: string[];
  selecionado: boolean;
}

function opcionalOuNull(valor: unknown): string | null {
  if (valor === null || valor === undefined) return null;
  const limpo = String(valor).trim();
  return limpo.length > 0 ? limpo : null;
}

export function normalizarTexto(texto: string): string {
  return (texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function distanciaMetros(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const raio = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 2 * raio * Math.asin(Math.sqrt(a));
}

function dividirLinhaCsv(linha: string, delimitador: string): string[] {
  const campos: string[] = [];
  let atual = "";
  let emAspas = false;

  for (let i = 0; i < linha.length; i += 1) {
    const ch = linha[i];
    if (ch === '"') {
      if (emAspas && linha[i + 1] === '"') {
        atual += '"';
        i += 1;
      } else {
        emAspas = !emAspas;
      }
    } else if (ch === delimitador && !emAspas) {
      campos.push(atual.trim());
      atual = "";
    } else {
      atual += ch;
    }
  }
  campos.push(atual.trim());
  return campos;
}

export function parsearArquivoImportacao(
  conteudo: string,
): PontoImportacaoBruto[] {
  const limpo = conteudo.replace(/^\uFEFF/, "").trim();
  if (!limpo) return [];

  // Tenta JSON primeiro
  if (limpo.startsWith("[") || limpo.startsWith("{")) {
    const parsed = JSON.parse(limpo) as unknown;
    const lista = Array.isArray(parsed)
      ? parsed
      : parsed &&
          typeof parsed === "object" &&
          "pontos" in parsed &&
          Array.isArray((parsed as { pontos: unknown }).pontos)
        ? (parsed as { pontos: unknown[] }).pontos
        : null;

    if (!lista) {
      throw new Error(
        "O JSON precisa ser um array de objetos ou conter a chave 'pontos'.",
      );
    }

    return lista
      .filter((item): item is Record<string, unknown> =>
        Boolean(item && typeof item === "object"),
      )
      .map((item) => ({
        nome: String(item.nome ?? "").trim(),
        categoria: String(item.categoria ?? item.categoria_nome ?? "").trim(),
        endereco: String(item.endereco ?? "").trim(),
        descricao: String(item.descricao ?? "").trim(),
        latitude:
          typeof item.latitude === "number"
            ? item.latitude
            : String(item.latitude ?? "").trim(),
        longitude:
          typeof item.longitude === "number"
            ? item.longitude
            : String(item.longitude ?? "").trim(),
        telefone: opcionalOuNull(item.telefone ?? item.fone),
        whatsapp: opcionalOuNull(item.whatsapp ?? item.zap),
        horario_funcionamento: opcionalOuNull(
          item.horario_funcionamento ?? item.horario ?? item.horarios,
        ),
        site_ou_instagram: opcionalOuNull(
          item.site_ou_instagram ?? item.site ?? item.instagram ?? item.url,
        ),
        bairro: opcionalOuNull(item.bairro ?? item.distrito),
        subcategoria: opcionalOuNull(item.subcategoria ?? item.subtipo),
        fonte: String(item.fonte ?? "").trim(),
        precisao_coordenada: String(item.precisao_coordenada ?? "").trim(),
      }));
  }

  // Fallback para CSV (detecta ';' ou ',')
  const linhas = limpo
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (linhas.length < 2) {
    throw new Error(
      "O CSV precisa ter cabeçalho e pelo menos uma linha de dados.",
    );
  }

  const cabecalhoLinha = linhas[0];
  const delimitador =
    (cabecalhoLinha.match(/;/g)?.length ?? 0) >=
    (cabecalhoLinha.match(/,/g)?.length ?? 0)
      ? ";"
      : ",";

  const cabecalhos = dividirLinhaCsv(cabecalhoLinha, delimitador).map((c) =>
    normalizarTexto(c).replace(/\s+/g, "_"),
  );

  const idx = (nomes: string[]) =>
    cabecalhos.findIndex((c) => nomes.includes(c));

  const iNome = idx(["nome", "local", "titulo"]);
  const iCat = idx(["categoria", "categoria_nome", "tipo"]);
  const iEnd = idx(["endereco", "rua", "logradouro"]);
  const iDesc = idx(["descricao", "detalhes"]);
  const iLat = idx(["latitude", "lat"]);
  const iLng = idx(["longitude", "lng", "lon"]);
  const iTel = idx(["telefone", "fone", "tel"]);
  const iZap = idx(["whatsapp", "zap", "wpp"]);
  const iHorario = idx([
    "horario_funcionamento",
    "horario",
    "horarios",
    "funcionamento",
  ]);
  const iSite = idx([
    "site_ou_instagram",
    "site",
    "instagram",
    "url",
    "website",
  ]);
  const iBairro = idx(["bairro", "distrito", "regiao"]);
  const iSubcat = idx(["subcategoria", "subtipo", "especialidade"]);
  const iFonte = idx(["fonte", "origem"]);
  const iPrec = idx(["precisao_coordenada", "precisao"]);

  if (iNome === -1 || iEnd === -1 || iLat === -1 || iLng === -1) {
    throw new Error(
      "Cabeçalho CSV inválido. Inclua ao menos: nome, endereco, latitude e longitude.",
    );
  }

  return linhas.slice(1).map((linha) => {
    const cols = dividirLinhaCsv(linha, delimitador);
    return {
      nome: cols[iNome] ?? "",
      categoria: iCat >= 0 ? (cols[iCat] ?? "") : "",
      endereco: cols[iEnd] ?? "",
      descricao: iDesc >= 0 ? (cols[iDesc] ?? "") : "",
      latitude: cols[iLat] ?? "",
      longitude: cols[iLng] ?? "",
      telefone: iTel >= 0 ? opcionalOuNull(cols[iTel]) : null,
      whatsapp: iZap >= 0 ? opcionalOuNull(cols[iZap]) : null,
      horario_funcionamento:
        iHorario >= 0 ? opcionalOuNull(cols[iHorario]) : null,
      site_ou_instagram: iSite >= 0 ? opcionalOuNull(cols[iSite]) : null,
      bairro: iBairro >= 0 ? opcionalOuNull(cols[iBairro]) : null,
      subcategoria: iSubcat >= 0 ? opcionalOuNull(cols[iSubcat]) : null,
      fonte: iFonte >= 0 ? (cols[iFonte] ?? "") : "",
      precisao_coordenada: iPrec >= 0 ? (cols[iPrec] ?? "") : "",
    };
  });
}

function encontrarDuplicata(
  nome: string,
  lat: number,
  lng: number,
  existentes: Ponto[],
): string | null {
  const nomeNorm = normalizarTexto(nome);
  if (!nomeNorm) return null;

  const palavrasNovo = new Set(
    nomeNorm.split(" ").filter((p) => p.length >= 4),
  );

  for (const existente of existentes) {
    const exNorm = normalizarTexto(existente.nome);
    if (
      nomeNorm === exNorm ||
      (nomeNorm.length >= 8 &&
        (nomeNorm.includes(exNorm) || exNorm.includes(nomeNorm)))
    ) {
      return existente.nome;
    }

    const exLat = Number(existente.latitude);
    const exLng = Number(existente.longitude);
    if (Number.isFinite(exLat) && Number.isFinite(exLng)) {
      const dist = distanciaMetros(lat, lng, exLat, exLng);
      if (dist < 40) {
        const palavrasEx = exNorm.split(" ").filter((p) => p.length >= 4);
        const intersecao = palavrasEx.some((p) => palavrasNovo.has(p));
        if (intersecao) {
          return existente.nome;
        }
      }
    }
  }

  return null;
}

export function prepararLoteImportacao(
  brutos: PontoImportacaoBruto[],
  pontosExistentes: Ponto[],
  categoriasExistentes: Categoria[],
): ItemImportacaoPreparado[] {
  const mapaCategorias = new Map<string, number>();
  for (const cat of categoriasExistentes) {
    mapaCategorias.set(normalizarTexto(cat.nome), cat.id);
  }

  const vistosNoLote = new Set<string>();

  return brutos.map((item, indice) => {
    const nome = item.nome.trim();
    const endereco = item.endereco.trim();
    const descricao = (item.descricao ?? "").trim();
    const categoriaNomeOriginal = item.categoria.trim();
    const lat = Number(String(item.latitude).replace(",", "."));
    const lng = Number(String(item.longitude).replace(",", "."));

    const erros: string[] = [];
    if (!nome) erros.push("Nome obrigatório");
    if (nome.length > 100) erros.push("Nome excede 100 caracteres");
    if (!endereco) erros.push("Endereço obrigatório");
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      erros.push("Latitude inválida");
    }
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
      erros.push("Longitude inválida");
    }

    const chaveNome = normalizarTexto(nome);
    let duplicataDe =
      Number.isFinite(lat) && Number.isFinite(lng)
        ? encontrarDuplicata(nome, lat, lng, pontosExistentes)
        : null;

    if (!duplicataDe && chaveNome && vistosNoLote.has(chaveNome)) {
      duplicataDe = "Item repetido neste mesmo arquivo";
    }
    if (chaveNome) {
      vistosNoLote.add(chaveNome);
    }

    const catNorm = normalizarTexto(categoriaNomeOriginal);
    const idCategoriaMapeada = mapaCategorias.get(catNorm) ?? null;

    return {
      chaveInterna: `${indice}-${chaveNome || "sem-nome"}`,
      nome,
      categoriaNomeOriginal,
      idCategoriaMapeada,
      endereco,
      descricao,
      latitude: Number.isFinite(lat) ? Number(lat.toFixed(6)) : 0,
      longitude: Number.isFinite(lng) ? Number(lng.toFixed(6)) : 0,
      telefone: opcionalOuNull(item.telefone),
      whatsapp: opcionalOuNull(item.whatsapp),
      horarioFuncionamento: opcionalOuNull(item.horario_funcionamento),
      siteOuInstagram: opcionalOuNull(item.site_ou_instagram),
      bairro: opcionalOuNull(item.bairro),
      subcategoria: opcionalOuNull(item.subcategoria),
      fonte: (item.fonte ?? "").trim(),
      precisaoCoordenada: (item.precisao_coordenada ?? "").trim(),
      duplicataDe,
      erros,
      selecionado: erros.length === 0 && duplicataDe === null,
    };
  });
}
