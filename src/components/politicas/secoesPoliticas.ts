export type DocId = "termos" | "privacidade";

export interface ClausulaInfo {
  id: string;
  numero: string;
  indice: string;
  titulo: string;
  textoBusca: string;
}

export const SECOES_TERMOS: ClausulaInfo[] = [
  {
    id: "termos-o-que-e",
    numero: "01",
    indice: "1. Sobre o Guia Assis",
    titulo: "Sobre o Guia Assis e aceitação",
    textoBusca:
      "sobre guia assis aceitação projeto final curso pfc informatica mapa servicos historia favoritos avaliacoes acessibilidade iassis",
  },
  {
    id: "termos-conta",
    numero: "02",
    indice: "2. Conta e segurança",
    titulo: "Cadastro, conta e segurança",
    textoBusca:
      "cadastro conta seguranca email codigo 6 digitos senha menores de idade encerramento voluntario excluir conta perfil",
  },
  {
    id: "termos-conduta",
    numero: "03",
    indice: "3. Regras de uso e avaliações",
    titulo: "Regras de boa convivência e avaliações",
    textoBusca:
      "regras boa convivencia avaliacoes estrelas tags foto perfil spam robos scrapers painel administrativo moderacao bloqueio contas",
  },
  {
    id: "termos-informacoes",
    numero: "04",
    indice: "4. Informações, mapas e IAssis",
    titulo: "Precisão das informações, rotas e IAssis",
    textoBusca:
      "precisao informacoes horarios emergencias hospitais ubs farmacias rotas google maps waze chatbot iassis botpress inteligencia artificial",
  },
  {
    id: "termos-estabelecimentos",
    numero: "05",
    indice: "5. Estabelecimentos e propriedade",
    titulo: "Propriedade intelectual e estabelecimentos listados",
    textoBusca:
      "propriedade intelectual estabelecimentos openstreetmap comerciantes atualizar remover cadastro endereco foto",
  },
  {
    id: "termos-disponibilidade",
    numero: "06",
    indice: "6. Disponibilidade e alterações",
    titulo: "Disponibilidade, responsabilidade e atualizações",
    textoBusca:
      "disponibilidade responsabilidade atualizacoes nuvem manutencao leis brasil",
  },
];

export const SECOES_PRIVACIDADE: ClausulaInfo[] = [
  {
    id: "priv-coleta",
    numero: "01",
    indice: "1. Quais dados coletamos",
    titulo: "Quais dados coletamos e por quê",
    textoBusca:
      "dados coletamos lgpd lei 13709 conta tradicional nome nascimento email bcrypt google oauth perfil foto webp imagekit ip codigos hmac auditoria",
  },
  {
    id: "priv-uso",
    numero: "02",
    indice: "2. Como usamos os dados",
    titulo: "Para que usamos essas informações",
    textoBusca:
      "como usamos dados autenticacao sessao personalizacao comunidade emails transacionais spam protecao abusos",
  },
  {
    id: "priv-mapa-armazenamento",
    numero: "03",
    indice: "3. GPS, navegador e cookies",
    titulo: "Geolocalização, armazenamento local e cookies",
    textoBusca:
      "geolocalizacao gps perto de mim armazenamento local cookies httponly access_token refresh_token localstorage sessionstorage tema tamanhofonte emailpendente",
  },
  {
    id: "priv-terceiros",
    numero: "04",
    indice: "4. Serviços de terceiros",
    titulo: "Serviços externos utilizados pelo site",
    textoBusca:
      "servicos externos terceiros google oauth brevo imagekit openstreetmap leaflet botpress iassis vlibras google tradutor",
  },
  {
    id: "priv-seguranca",
    numero: "05",
    indice: "5. Segurança e retenção",
    titulo: "Como protegemos e por quanto tempo guardamos",
    textoBusca:
      "seguranca retencao https ssl bcrypt token jwt access refresh cookie httponly helmet cors sharp retencao exclusao conta foto",
  },
  {
    id: "priv-direitos",
    numero: "06",
    indice: "6. Seus direitos (LGPD)",
    titulo: "Seus direitos pela LGPD e como exercê-los",
    textoBusca:
      "direitos lgpd autoatendimento editar nome trocar foto avaliacoes favoritos excluir conta responsaveis controladora email",
  },
];

export const EMAIL_CONTATO = "guia.assis.pr@gmail.com";
