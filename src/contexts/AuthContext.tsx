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
  apiRequest,
  buscarUsuarioAtual,
  listarFavoritosUsuario,
} from "@/lib/api";
import type { Usuario } from "@/types";
import { useToast } from "./ToastContext";

interface AuthContextValue {
  usuario: Usuario | null;
  token: string | null;
  ehAdmin: boolean;
  carregando: boolean;
  favoritosIds: Set<number>;
  entrar: (token: string, usuario: Usuario) => void;
  sair: () => void;
  recarregarUsuario: () => Promise<void>;
  alternarFavorito: (idPonto: number) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [favoritosIds, setFavoritosIds] = useState<Set<number>>(new Set());
  const [carregando, setCarregando] = useState(true);
  const { mostrarAlerta } = useToast();

  const limparSessao = useCallback(() => {
    window.localStorage.removeItem("token");
    window.localStorage.removeItem("usuario");
    setToken(null);
    setUsuario(null);
    setFavoritosIds(new Set());
  }, []);

  const carregarFavoritos = useCallback(async (jwt: string) => {
    try {
      const lista = await listarFavoritosUsuario(jwt);
      setFavoritosIds(new Set(lista.map((ponto) => Number(ponto.id))));
    } catch {
      // Favoritos são secundários; não bloqueiam a sessão
    }
  }, []);

  const recarregarUsuario = useCallback(async () => {
    const tokenSalvo = window.localStorage.getItem("token");
    if (!tokenSalvo) {
      limparSessao();
      setCarregando(false);
      return;
    }

    setToken(tokenSalvo);
    try {
      const { usuario: usuarioAtual } = await buscarUsuarioAtual(tokenSalvo);
      setUsuario(usuarioAtual);
      window.localStorage.setItem("usuario", JSON.stringify(usuarioAtual));
      await carregarFavoritos(tokenSalvo);
    } catch (erro) {
      if (erro instanceof ApiError) {
        if (erro.status === 401) {
          limparSessao();
        } else if (
          erro.status === 403 &&
          erro.dados?.codigo === "CONTA_BLOQUEADA"
        ) {
          limparSessao();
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
  }, [carregarFavoritos, limparSessao, mostrarAlerta]);

  useEffect(() => {
    const tokenSalvo = window.localStorage.getItem("token");
    const usuarioSalvo = window.localStorage.getItem("usuario");
    if (tokenSalvo && usuarioSalvo) {
      setToken(tokenSalvo);
      try {
        setUsuario(JSON.parse(usuarioSalvo) as Usuario);
      } catch {
        // Ignora cache corrompido
      }
    }
    void recarregarUsuario();
  }, [recarregarUsuario]);

  const entrar = useCallback(
    (novoToken: string, novoUsuario: Usuario) => {
      window.localStorage.setItem("token", novoToken);
      window.localStorage.setItem("usuario", JSON.stringify(novoUsuario));
      setToken(novoToken);
      setUsuario(novoUsuario);
      void carregarFavoritos(novoToken);
    },
    [carregarFavoritos],
  );

  const sair = useCallback(() => {
    limparSessao();
    mostrarAlerta("Você saiu da sua conta.", "info", 3000);
  }, [limparSessao, mostrarAlerta]);

  const alternarFavorito = useCallback(
    async (idPonto: number): Promise<boolean> => {
      if (!token) {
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
          token,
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
    [favoritosIds, mostrarAlerta, token],
  );

  const ehAdmin = Boolean(usuario && Number(usuario.eh_admin) === 1);

  const valor = useMemo(
    () => ({
      usuario,
      token,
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
      token,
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
