"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  ApiError,
  aoExpirarSessao,
  apiRequest,
  buscarUsuarioAtual,
  fazerLogout,
  listarFavoritosUsuario,
} from "@/lib/api";
import type { Usuario } from "@/types";
import { useToast } from "./ToastContext";

interface OpcoesSair {
  silencioso?: boolean;
}

interface AuthContextValue {
  usuario: Usuario | null;
  estaAutenticado: boolean;
  ehAdmin: boolean;
  carregando: boolean;
  favoritosIds: Set<number>;
  entrar: (usuario: Usuario) => void;
  sair: (opcoes?: OpcoesSair) => Promise<void>;
  recarregarUsuario: () => Promise<void>;
  alternarFavorito: (idPonto: number) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function limparLegadoLocalStorage() {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem("token");
    window.localStorage.removeItem("usuario");
  } catch {
    // Ignora caso storage esteja indisponível
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [favoritosIds, setFavoritosIds] = useState<Set<number>>(new Set());
  const [carregando, setCarregando] = useState(true);
  const { mostrarAlerta } = useToast();

  const limparSessaoLocal = useCallback(() => {
    limparLegadoLocalStorage();
    setUsuario(null);
    setFavoritosIds(new Set());
  }, []);

  const carregarFavoritos = useCallback(async () => {
    try {
      const lista = await listarFavoritosUsuario();
      setFavoritosIds(new Set(lista.map((ponto) => Number(ponto.id))));
    } catch {
      // Favoritos são secundários; não bloqueiam a sessão
    }
  }, []);

  const recarregarUsuario = useCallback(async () => {
    try {
      const { usuario: usuarioAtual } = await buscarUsuarioAtual();
      setUsuario(usuarioAtual);
      await carregarFavoritos();
    } catch (erro) {
      if (erro instanceof ApiError) {
        if (erro.status === 401) {
          limparSessaoLocal();
        } else if (
          erro.status === 403 &&
          erro.dados?.codigo === "CONTA_BLOQUEADA"
        ) {
          limparSessaoLocal();
          mostrarAlerta(
            erro.message || "Sua conta está bloqueada pelo administrador.",
            "erro",
            5000,
          );
        }
      }
    } finally {
      setCarregando(false);
    }
  }, [carregarFavoritos, limparSessaoLocal, mostrarAlerta]);

  useEffect(() => {
    let ativo = true;
    limparLegadoLocalStorage();
    const cancelarListener = aoExpirarSessao(limparSessaoLocal);

    async function inicializarSessao() {
      try {
        const { usuario: usuarioAtual } = await buscarUsuarioAtual();
        if (!ativo) return;
        setUsuario(usuarioAtual);
        try {
          const lista = await listarFavoritosUsuario();
          if (ativo) {
            setFavoritosIds(new Set(lista.map((ponto) => Number(ponto.id))));
          }
        } catch {
          // Favoritos são secundários; não bloqueiam a sessão
        }
      } catch (erro) {
        if (!ativo) return;
        if (erro instanceof ApiError) {
          if (erro.status === 401) {
            limparSessaoLocal();
          } else if (
            erro.status === 403 &&
            erro.dados?.codigo === "CONTA_BLOQUEADA"
          ) {
            limparSessaoLocal();
            mostrarAlerta(
              erro.message || "Sua conta está bloqueada pelo administrador.",
              "erro",
              5000,
            );
          }
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    void inicializarSessao();
    return () => {
      ativo = false;
      cancelarListener();
    };
  }, [limparSessaoLocal, mostrarAlerta]);

  const entrar = useCallback(
    (novoUsuario: Usuario) => {
      limparLegadoLocalStorage();
      setUsuario(novoUsuario);
      void carregarFavoritos();
    },
    [carregarFavoritos],
  );

  const sair = useCallback(
    async (opcoes?: OpcoesSair) => {
      try {
        await fazerLogout();
      } catch {
        // Mesmo com falha de rede, limpa o estado local da sessão
      } finally {
        limparSessaoLocal();
      }
      if (!opcoes?.silencioso) {
        mostrarAlerta("Você saiu da sua conta.", "info", 3000);
      }
    },
    [limparSessaoLocal, mostrarAlerta],
  );

  const alternarFavorito = useCallback(
    async (idPonto: number): Promise<boolean> => {
      if (!usuario) {
        mostrarAlerta("Entre na sua conta para salvar favoritos.", "info");
        return false;
      }

      const jaFavoritado = favoritosIds.has(idPonto);
      setFavoritosIds((anterior) => {
        const proximo = new Set(anterior);
        if (jaFavoritado) proximo.delete(idPonto);
        else proximo.add(idPonto);
        return proximo;
      });

      try {
        await apiRequest(`/usuario/favoritos/${idPonto}`, {
          method: jaFavoritado ? "DELETE" : "POST",
        });
        mostrarAlerta(
          jaFavoritado
            ? "Local removido dos favoritos."
            : "Local salvo nos favoritos.",
          "sucesso",
          2500,
        );
        return !jaFavoritado;
      } catch (erro) {
        setFavoritosIds((anterior) => {
          const revertido = new Set(anterior);
          if (jaFavoritado) revertido.add(idPonto);
          else revertido.delete(idPonto);
          return revertido;
        });
        const mensagem =
          erro instanceof ApiError
            ? erro.message
            : "Não foi possível atualizar os favoritos agora.";
        mostrarAlerta(mensagem, "erro");
        return jaFavoritado;
      }
    },
    [favoritosIds, mostrarAlerta, usuario],
  );

  const estaAutenticado = Boolean(usuario);
  const ehAdmin = Boolean(usuario && Number(usuario.eh_admin) === 1);

  const valor = useMemo(
    () => ({
      usuario,
      estaAutenticado,
      ehAdmin,
      carregando,
      favoritosIds,
      entrar,
      sair,
      recarregarUsuario,
      alternarFavorito,
    }),
    [
      usuario,
      estaAutenticado,
      ehAdmin,
      carregando,
      favoritosIds,
      entrar,
      sair,
      recarregarUsuario,
      alternarFavorito,
    ],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error("useAuth precisa ser usado dentro de AuthProvider.");
  }
  return contexto;
}
