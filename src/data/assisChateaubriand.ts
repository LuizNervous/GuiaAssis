export interface DadoCidade {
  rotulo: string;
  valor: string;
  detalhe: string;
}

export interface ContatoUtilidade {
  id: string;
  nome: string;
  telefoneExibicao: string;
  telefoneHref: string;
  telefoneSecundario?: {
    rotulo: string;
    exibicao: string;
    href: string;
  };
  endereco?: string;
  observacao: string;
  categoria: "emergencia" | "saude" | "orgaos" | "servicos";
  palavrasChave: string[];
  siteUrl?: string;
  buscaGuia?: string;
}

export interface ServicoDigitalOficial {
  nome: string;
  descricao: string;
  url: string;
  orgao: string;
}

export interface FeriadoMunicipal {
  data: string;
  nome: string;
  tipo: string;
  descricao: string;
}

export interface DestaqueCidade {
  titulo: string;
  subtitulo: string;
  descricao: string;
  imagem: string;
  alt: string;
  buscaGuia: string;
}

export interface DistritoLocalidade {
  nome: string;
  classificacao: "Distrito sede" | "Distrito oficial" | "Patrimônio rural";
  descricao: string;
}

export interface DistanciaCidade {
  cidade: string;
  distanciaKm: string;
  referencia: string;
}

export interface RodoviaAcesso {
  codigo: string;
  ligacao: string;
  descricao: string;
}

export interface EventoTradicional {
  nome: string;
  periodo: string;
  local: string;
  descricao: string;
}

export interface PerguntaFrequente {
  pergunta: string;
  resposta: string;
}

export const DADOS_OFICIAIS_CIDADE: DadoCidade[] = [
  {
    rotulo: "População",
    valor: "36.808",
    detalhe: "Habitantes segundo o Censo IBGE 2022",
  },
  {
    rotulo: "Área territorial",
    valor: "969,6 km²",
    detalhe: "Município no Oeste do Paraná (Vale do Piquiri)",
  },
  {
    rotulo: "Emancipação",
    valor: "20 ago 1966",
    detalhe: "Criado pela Lei Estadual nº 5.389",
  },
  {
    rotulo: "PIB per capita",
    valor: "R$ 55,2 mil",
    detalhe: "Referência IBGE — polo do agronegócio e cooperativismo",
  },
  {
    rotulo: "Divisão territorial",
    valor: "3 distritos",
    detalhe: "Sede, Bragantina e Encantado d'Oeste + patrimônios rurais",
  },
  {
    rotulo: "Gentílico e CEP",
    valor: "Chateaubriandense",
    detalhe: "CEP geral 85935-000 · Região turística Riquezas do Oeste",
  },
];

export const CONTATOS_EMERGENCIA: ContatoUtilidade[] = [
  {
    id: "samu",
    nome: "SAMU — Urgência Médica",
    telefoneExibicao: "192",
    telefoneHref: "tel:192",
    observacao: "Atendimento móvel de urgência 24 horas para emergências clínicas e traumas.",
    categoria: "emergencia",
    palavrasChave: ["ambulancia", "emergencia", "medico", "socorro", "samu", "192"],
  },
  {
    id: "bombeiros",
    nome: "Corpo de Bombeiros",
    telefoneExibicao: "193",
    telefoneHref: "tel:193",
    endereco: "Rua Cuiabá — Assis Chateaubriand (4º GBM)",
    observacao: "Incêndios, resgates, acidentes e salvamentos 24 horas.",
    categoria: "emergencia",
    palavrasChave: ["bombeiro", "fogo", "incendio", "resgate", "acidente", "193"],
  },
  {
    id: "pm",
    nome: "Polícia Militar (PMPR)",
    telefoneExibicao: "190",
    telefoneHref: "tel:190",
    observacao: "Ocorrências policiais, emergências de segurança pública e patrulhamento 24 horas.",
    categoria: "emergencia",
    palavrasChave: ["policia", "militar", "seguranca", "roubo", "emergencia", "190"],
  },
  {
    id: "defesa-civil",
    nome: "Defesa Civil",
    telefoneExibicao: "199",
    telefoneHref: "tel:199",
    observacao: "Alagamentos, vendavais e desastres naturais. Envie seu CEP por SMS para 40199 para receber alertas.",
    categoria: "emergencia",
    palavrasChave: ["defesa civil", "tempestade", "chuva", "alerta", "199", "40199"],
  },
  {
    id: "pre",
    nome: "Polícia Rodoviária Estadual (PRE)",
    telefoneExibicao: "198",
    telefoneHref: "tel:198",
    observacao: "Emergências e ocorrências nas rodovias estaduais da região (PR-239, PR-486 e PR-317).",
    categoria: "emergencia",
    palavrasChave: ["rodovia", "estrada", "acidente", "pre", "198", "pr-239", "pr-486"],
  },
  {
    id: "policia-civil",
    nome: "Polícia Civil — Delegacia Local",
    telefoneExibicao: "(44) 3528-1457",
    telefoneHref: "tel:+554435281457",
    telefoneSecundario: {
      rotulo: "Disque Denúncia / Emergência PC",
      exibicao: "197",
      href: "tel:197",
    },
    observacao: "Registro de ocorrências, investigações e atendimento policial civil no município.",
    categoria: "emergencia",
    palavrasChave: ["delegacia", "policia civil", "boletim", "ocorrencia", "197"],
  },
];

export const CONTATOS_SAUDE: ContatoUtilidade[] = [
  {
    id: "hospital-moacir",
    nome: "Hospital Beneficente Moacir Micheletto",
    telefoneExibicao: "(44) 3528-4228",
    telefoneHref: "tel:+554435284228",
    telefoneSecundario: {
      rotulo: "Plantão",
      exibicao: "(44) 98402-2517",
      href: "tel:+5544984022517",
    },
    endereco: "Rua Curitiba, 165 — Jardim América",
    observacao: "Referência hospitalar do município com atendimento de urgência, internação e especialidades.",
    categoria: "saude",
    palavrasChave: ["hospital", "moacir", "micheletto", "beneficente", "urgencia", "pronto socorro"],
    buscaGuia: "Hospital",
  },
  {
    id: "hospital-sao-lucas",
    nome: "Hospital São Lucas",
    telefoneExibicao: "(44) 3528-4321",
    telefoneHref: "tel:+554435284321",
    endereco: "Rua 15 de Novembro, 220 — Centro",
    observacao: "Hospital geral localizado na região central com consultas e atendimentos clínicos.",
    categoria: "saude",
    palavrasChave: ["hospital", "sao lucas", "pronto atendimento", "centro", "saude"],
    buscaGuia: "São Lucas",
  },
  {
    id: "ubs-central",
    nome: "UBS Central / CIASP",
    telefoneExibicao: "(44) 3528-1534",
    telefoneHref: "tel:+554435281534",
    endereco: "Avenida México, 505 — Jardim Progresso",
    observacao: "Centro Integrado de Assistência em Saúde Pública — atenção básica e encaminhamentos.",
    categoria: "saude",
    palavrasChave: ["ubs", "posto de saude", "ciasp", "vacina", "consulta", "central"],
    buscaGuia: "UBS",
  },
  {
    id: "ubs-panorama",
    nome: "UBS Panorama (USF Jussara e Panorama)",
    telefoneExibicao: "(44) 3528-2899",
    telefoneHref: "tel:+554435282899",
    endereco: "Rua das Rosas, 396 — Jardim Panorama",
    observacao: "Unidade de Saúde da Família atendendo os bairros Panorama e Jussara.",
    categoria: "saude",
    palavrasChave: ["ubs", "panorama", "jussara", "posto de saude", "vacina"],
    buscaGuia: "UBS",
  },
  {
    id: "ubs-araca",
    nome: "UBS Araçá (USF Prof. Enoque José de Moura)",
    telefoneExibicao: "(44) 3528-8455",
    telefoneHref: "tel:+554435288455",
    endereco: "Rua Marechal Deodoro, 509 — Jardim Araçá",
    observacao: "Atendimento de atenção básica para os bairros Araçá e Sheila (central via Prefeitura/Saúde).",
    categoria: "saude",
    palavrasChave: ["ubs", "araca", "sheila", "posto de saude"],
    buscaGuia: "UBS",
  },
  {
    id: "ubs-progresso",
    nome: "UBS Jardim Progresso (CIASP 2)",
    telefoneExibicao: "(44) 3528-8455",
    telefoneHref: "tel:+554435288455",
    endereco: "Rua Pernambuco, 411 — Jardim Progresso",
    observacao: "Unidade básica da rede municipal de saúde no Jardim Progresso (informações via Secretaria de Saúde).",
    categoria: "saude",
    palavrasChave: ["ubs", "progresso", "ciasp", "posto de saude"],
    buscaGuia: "UBS",
  },
  {
    id: "ubs-monaco",
    nome: "UBS Mônaco (USF Pastor Joaquim Belarmino Fragoso)",
    telefoneExibicao: "(44) 3528-8455",
    telefoneHref: "tel:+554435288455",
    endereco: "Avenida Radial Sul, s/n — Jardim Europa / Mônaco",
    observacao: "Unidade de Saúde da Família da região do Jardim Europa e Mônaco.",
    categoria: "saude",
    palavrasChave: ["ubs", "monaco", "europa", "radial sul", "posto de saude"],
    buscaGuia: "UBS",
  },
];

export const CONTATOS_ORGAOS_PUBLICOS: ContatoUtilidade[] = [
  {
    id: "prefeitura",
    nome: "Prefeitura Municipal (Paço Municipal)",
    telefoneExibicao: "(44) 3528-8455",
    telefoneHref: "tel:+554435288455",
    endereco: "Avenida Cívica, s/n — Centro · CEP 85935-000",
    observacao: "Atendimento administrativo, secretarias municipais, tributos e protocolos públicos.",
    categoria: "orgaos",
    palavrasChave: ["prefeitura", "paco", "iptu", "tributos", "secretaria", "protocolo"],
    siteUrl: "https://www.assischateaubriand.pr.gov.br/",
  },
  {
    id: "camara",
    nome: "Câmara Municipal de Assis Chateaubriand",
    telefoneExibicao: "(44) 3528-5110",
    telefoneHref: "tel:+554435285110",
    endereco: "Rua João Pessoa, 104 — Centro",
    observacao: "Poder Legislativo municipal, sessões plenárias, leis municipais e atendimento ao cidadão.",
    categoria: "orgaos",
    palavrasChave: ["camara", "vereadores", "leis", "legislativo"],
    siteUrl: "https://www.camarassis.pr.gov.br/",
  },
  {
    id: "conselho-tutelar",
    nome: "Conselho Tutelar",
    telefoneExibicao: "(44) 3528-1817",
    telefoneHref: "tel:+554435281817",
    telefoneSecundario: {
      rotulo: "Plantão de urgência",
      exibicao: "(44) 99153-5173",
      href: "tel:+5544991535173",
    },
    endereco: "Rua Monte Carlo, 25 — Jardim Carolina",
    observacao: "Proteção e garantia dos direitos da criança e do adolescente (também atende pelo (44) 3528-2465).",
    categoria: "orgaos",
    palavrasChave: ["conselho tutelar", "crianca", "adolescente", "protecao", "denuncia"],
  },
  {
    id: "forum",
    nome: "Fórum da Comarca de Assis Chateaubriand",
    telefoneExibicao: "(44) 3259-7540",
    telefoneHref: "tel:+554432597540",
    telefoneSecundario: {
      rotulo: "Alternativo",
      exibicao: "(44) 3528-6405",
      href: "tel:+554435286405",
    },
    endereco: "Rua Recife, 216 — Centro Cívico",
    observacao: "Poder Judiciário estadual (TJPR). Para título de eleitor, a cidade é atendida pela 113ª Zona Eleitoral (TRE-PR).",
    categoria: "orgaos",
    palavrasChave: ["forum", "justica", "tjpr", "eleitoral", "titulo", "processo"],
  },
  {
    id: "ifpr",
    nome: "IFPR — Campus Assis Chateaubriand",
    telefoneExibicao: "(44) 3528-6885",
    telefoneHref: "tel:+554435286885",
    endereco: "Avenida Cívica — Centro Cívico",
    observacao: "Instituto Federal do Paraná com ensino técnico, graduação, pesquisa e eventos abertos à comunidade.",
    categoria: "orgaos",
    palavrasChave: ["ifpr", "faculdade", "escola", "ensino", "tecnico", "educacao"],
    siteUrl: "https://ifpr.edu.br/assis-chateaubriand/",
  },
];

export const CONTATOS_SERVICOS_ESSENCIAIS: ContatoUtilidade[] = [
  {
    id: "copel",
    nome: "Copel — Energia Elétrica",
    telefoneExibicao: "0800 51 00 116",
    telefoneHref: "tel:08005100116",
    telefoneSecundario: {
      rotulo: "Ouvidoria",
      exibicao: "0800 647 0606",
      href: "tel:08006470606",
    },
    observacao: "Registro de falta de energia, emergências na rede elétrica e segunda via de faturas.",
    categoria: "servicos",
    palavrasChave: ["copel", "energia", "luz", "falta de luz", "poste", "eletrica"],
    siteUrl: "https://www.copel.com/",
  },
  {
    id: "sanepar",
    nome: "Sanepar — Água e Saneamento",
    telefoneExibicao: "0800 200 0115",
    telefoneHref: "tel:08002000115",
    telefoneSecundario: {
      rotulo: "WhatsApp oficial",
      exibicao: "(41) 99544-0115",
      href: "https://wa.me/5541995440115",
    },
    observacao: "Atendimento 24 horas para vazamentos, falta de água, ligações e consultas de conta.",
    categoria: "servicos",
    palavrasChave: ["sanepar", "agua", "esgoto", "vazamento", "falta de agua"],
    siteUrl: "https://site.sanepar.com.br/",
  },
  {
    id: "rodoviaria",
    nome: "Terminal Rodoviário de Assis Chateaubriand",
    telefoneExibicao: "(44) 3528-4984",
    telefoneHref: "tel:+554435284984",
    endereco: "Avenida Tupã, 2030 — Centro",
    observacao: "Embarque e desembarque intermunicipal ligando a cidade a Toledo, Cascavel, Umuarama, Curitiba e região.",
    categoria: "servicos",
    palavrasChave: ["rodoviaria", "onibus", "viagem", "passagem", "terminal", "transporte"],
    buscaGuia: "Rodoviária",
  },
  {
    id: "correios",
    nome: "Correios — Agência Central",
    telefoneExibicao: "(44) 3528-1862",
    telefoneHref: "tel:+554435281862",
    endereco: "Avenida Cívica, 162 — Centro Cívico · CEP 85935-970",
    observacao: "Postagem, retirada de encomendas e atendimento postal da sede do município.",
    categoria: "servicos",
    palavrasChave: ["correios", "encomenda", "carta", "sedex", "cep"],
  },
];

export const TODOS_CONTATOS_UTILIDADE: ContatoUtilidade[] = [
  ...CONTATOS_EMERGENCIA,
  ...CONTATOS_SAUDE,
  ...CONTATOS_ORGAOS_PUBLICOS,
  ...CONTATOS_SERVICOS_ESSENCIAIS,
];

export const SERVICOS_DIGITAIS_OFICIAIS: ServicoDigitalOficial[] = [
  {
    nome: "Portal da Prefeitura",
    descricao:
      "Notícias oficiais, decretos, editais, concursos, calendário de serviços e acesso às secretarias municipais.",
    url: "https://www.assischateaubriand.pr.gov.br/",
    orgao: "Prefeitura Municipal",
  },
  {
    nome: "Atendimento Digital (1Doc)",
    descricao:
      "Abertura e acompanhamento de protocolos, solicitações urbanas, ouvidoria e serviços administrativos online.",
    url: "https://assischateaubriand.1doc.com.br/",
    orgao: "Prefeitura · 1Doc",
  },
  {
    nome: "Câmara Municipal",
    descricao:
      "Consulta de leis municipais, projetos em tramitação, transparência legislativa e agenda de sessões.",
    url: "https://www.camarassis.pr.gov.br/",
    orgao: "Poder Legislativo",
  },
  {
    nome: "IFPR Campus Assis Chateaubriand",
    descricao:
      "Editais de ingresso, cursos técnicos e superiores gratuitos, calendário acadêmico e projetos de extensão.",
    url: "https://ifpr.edu.br/assis-chateaubriand/",
    orgao: "Educação Federal",
  },
];

export const FERIADOS_MUNICIPAIS: FeriadoMunicipal[] = [
  {
    data: "16 de julho",
    nome: "Dia de Nossa Senhora do Carmo",
    tipo: "Feriado religioso municipal",
    descricao:
      "Data dedicada à padroeira de Assis Chateaubriand, tradicionalmente marcada por celebrações na Igreja Matriz e programação comunitária.",
  },
  {
    data: "20 de agosto",
    nome: "Aniversário de Assis Chateaubriand",
    tipo: "Feriado civil municipal",
    descricao:
      "Comemora a emancipação político-administrativa do município em 20 de agosto de 1966 (Lei Estadual nº 5.389).",
  },
];

export const DESTAQUES_CONHECA_ASSIS: DestaqueCidade[] = [
  {
    titulo: "Parque São Francisco de Assis (Horto Municipal)",
    subtitulo: "Natureza e lazer ao ar livre",
    descricao:
      "Principal cartão-postal verde da cidade, com lagos, nascentes, árvores nativas, pistas de caminhada, parquinho infantil, quadras de areia e quiosques para reunir a família.",
    imagem: "/imagens/pontos/horto.jpg",
    alt: "Área verde e lago do Horto Municipal Parque São Francisco de Assis",
    buscaGuia: "Horto",
  },
  {
    titulo: "Centro de Eventos Ângelo Micheletto",
    subtitulo: "Grandes feiras e Expo Assis",
    descricao:
      "Estrutura preparada para exposições comerciais, festas típicas e grandes shows, sendo o palco oficial da Expo Assis e da tradicional Festa das Nações.",
    imagem: "/imagens/pontos/centro_eventos.jpg",
    alt: "Centro de Eventos Ângelo Micheletto em Assis Chateaubriand",
    buscaGuia: "Centro de Eventos",
  },
  {
    titulo: "Teatro Municipal e Centro Cívico",
    subtitulo: "Cultura e vida comunitária",
    descricao:
      "Ponto de encontro para apresentações artísticas, eventos escolares e atividades culturais no coração cívico da cidade, próximo à Prefeitura e ao IFPR.",
    imagem: "/imagens/pontos/teatro_municipal.jpg",
    alt: "Fachada do Teatro Municipal de Assis Chateaubriand",
    buscaGuia: "Teatro",
  },
  {
    titulo: "Praças do Carmo, dos Pioneiros e das Américas",
    subtitulo: "Convivência urbana e memória",
    descricao:
      "Espaços arborizados que contam a trajetória da colonização do Vale do Piquiri e movimentam os fins de tarde com famílias, comércio próximo e eventos sazonais.",
    imagem: "/imagens/pontos/praca_pioneiros.jpg",
    alt: "Praça dos Pioneiros em Assis Chateaubriand",
    buscaGuia: "Praça",
  },
];

export const DISTRITOS_E_LOCALIDADES: DistritoLocalidade[] = [
  {
    nome: "Assis Chateaubriand (Sede)",
    classificacao: "Distrito sede",
    descricao:
      "Concentra o centro comercial (como a Avenida Tupãssi), o Centro Cívico, hospitais, escolas, o IFPR e os principais bairros urbanos.",
  },
  {
    nome: "Bragantina",
    classificacao: "Distrito oficial",
    descricao:
      "Um dos distritos oficiais do município, com forte identidade comunitária, produção agrícola e ligação direta com a malha rural do Oeste.",
  },
  {
    nome: "Encantado d'Oeste",
    classificacao: "Distrito oficial",
    descricao:
      "Distrito tradicional reconhecido pela atividade agropecuária, vida tranquila e integração econômica com a sede e municípios vizinhos.",
  },
  {
    nome: "Nice, Silviolândia e Terra Nova do Piquiri",
    classificacao: "Patrimônio rural",
    descricao:
      "Patrimônios e comunidades históricas do interior — junto a localidades como Engenheiro Azaury — que sustentam a vocação agrícola de terra roxa do Vale do Piquiri.",
  },
];

export const RODOVIAS_DE_ACESSO: RodoviaAcesso[] = [
  {
    codigo: "PR-239",
    ligacao: "Conexão Oeste e Noroeste",
    descricao:
      "Principal corredor que integra Assis Chateaubriand a municípios vizinhos como Toledo, Jesuítas e Nova Aurora.",
  },
  {
    codigo: "PR-486",
    ligacao: "Integração regional e escoamento",
    descricao:
      "Rodovia estadual estratégica que liga o município a polos próximos no Oeste do Paraná e facilita o fluxo comercial e agroindustrial.",
  },
  {
    codigo: "PR-317",
    ligacao: "Eixo de ligação estadual",
    descricao:
      "Rota de referência regional conectando o Oeste a outros centros urbanos e rodovias estruturantes do Paraná.",
  },
];

export const DISTANCIAS_RODOVIARIAS: DistanciaCidade[] = [
  {
    cidade: "Toledo",
    distanciaKm: "~46 km",
    referencia: "Aeroporto regional mais próximo (~45 km)",
  },
  {
    cidade: "Palotina",
    distanciaKm: "~48 km",
    referencia: "Polo universitário e cooperativo vizinho",
  },
  {
    cidade: "Cascavel",
    distanciaKm: "~85 km",
    referencia: "Principal aeroporto comercial da região (~65 a 70 km)",
  },
  {
    cidade: "Umuarama",
    distanciaKm: "~88 km",
    referencia: "Conexão com o Noroeste paranaense",
  },
  {
    cidade: "Guaíra",
    distanciaKm: "~104 km",
    referencia: "Fronteira com Mato Grosso do Sul e Paraguai",
  },
  {
    cidade: "Curitiba",
    distanciaKm: "~575 km",
    referencia: "Capital do Estado do Paraná",
  },
];

export const EVENTOS_TRADICIONAIS: EventoTradicional[] = [
  {
    nome: "Festa da Padroeira Nossa Senhora do Carmo",
    periodo: "Julho (16/07)",
    local: "Igreja Matriz e região central",
    descricao:
      "Tradicional celebração religiosa e comunitária em homenagem à padroeira do município, feriado municipal.",
  },
  {
    nome: "Aniversário de Emancipação do Município",
    periodo: "Agosto (20/08)",
    local: "Programação cívica e espaços públicos",
    descricao:
      "Data oficial da fundação político-administrativa de Assis Chateaubriand (1966), marcada por atos cívicos e atividades culturais.",
  },
  {
    nome: "Expo Assis e Festa das Nações",
    periodo: "Outubro",
    local: "Centro de Eventos Ângelo Micheletto",
    descricao:
      "Maior evento sociocultural e econômico da cidade, reunindo exposição comercial e industrial, gastronomia típica na Festa das Nações, parque e shows nacionais.",
  },
  {
    nome: "Natal de Luz e programação de fim de ano",
    periodo: "Dezembro",
    local: "Praças centrais e Avenida Tupãssi",
    descricao:
      "Decoração natalina, apresentações culturais e horário especial no comércio local que atraem famílias de toda a microrregião.",
  },
];

export const PERGUNTAS_FREQUENTES_CIDADE: PerguntaFrequente[] = [
  {
    pergunta: "Onde fica Assis Chateaubriand e qual o aeroporto mais próximo?",
    resposta:
      "Assis Chateaubriand está localizada na região Oeste do Paraná, no Vale do Piquiri. O aeroporto regional mais próximo é o de Toledo (a cerca de 45 km), enquanto o Aeroporto de Cascavel (a cerca de 65 a 70 km) concentra a maior oferta de voos comerciais regulares para Curitiba e São Paulo.",
  },
  {
    pergunta: "O que move a economia de Assis Chateaubriand?",
    resposta:
      "A cidade se destaca como um dos polos econômicos do Oeste paranaense, impulsionada pelo agronegócio (grãos, suinocultura e piscicultura de tilápia), pelo cooperativismo e pela agroindústria — incluindo um dos maiores complexos frigoríficos de suínos da América Latina — além de comércio e serviços microrregionais.",
  },
  {
    pergunta: "Quais são os principais lugares para passear ao ar livre na cidade?",
    resposta:
      "O Parque São Francisco de Assis (Horto Municipal) é a área verde mais procurada, com lagos, trilhas de caminhada, parquinho e quiosques. Também valem a visita a Praça dos Pioneiros, a Praça das Américas, a Praça Nossa Senhora do Carmo e o Centro de Eventos Ângelo Micheletto em épocas de feira.",
  },
  {
    pergunta: "Quais são os feriados municipais de Assis Chateaubriand?",
    resposta:
      "Além dos feriados nacionais, o município possui dois feriados municipais: 16 de julho (Dia de Nossa Senhora do Carmo, padroeira da cidade) e 20 de agosto (Aniversário de Emancipação Política de Assis Chateaubriand).",
  },
  {
    pergunta: "Como encontrar farmácias, restaurantes e serviços perto de mim?",
    resposta:
      "Você pode usar o Guia de Serviços para filtrar por categoria e ver avaliações da comunidade, ou abrir o Mapa Interativo e ativar o recurso Perto de mim para traçar rotas diretamente no Google Maps ou no Waze.",
  },
];
