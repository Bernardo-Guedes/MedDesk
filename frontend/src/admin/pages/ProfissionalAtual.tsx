/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useState } from "react";

interface ProfissionalAtual {
  id: string | null;
  aviso: string | null;
  definir: (id: string) => void;
  limpar: (aviso?: string) => void;
}

// O backend não tem login: o profissional "logado" é escolhido num seletor e guardado no navegador.
const Ctx = createContext<ProfissionalAtual>({ id: null, aviso: null, definir: () => {}, limpar: () => {} });

export function ProvedorProfissional({ children }: { children: React.ReactNode }) {
  const [id, setId] = useState<string | null>(() => localStorage.getItem("profissionalId"));
  const [aviso, setAviso] = useState<string | null>(null);
  const definir = useCallback((novo: string) => {
    localStorage.setItem("profissionalId", novo);
    setId(novo);
    setAviso(null);
  }, []);
  const limpar = useCallback((motivo?: string) => {
    localStorage.removeItem("profissionalId");
    setId(null);
    setAviso(motivo ?? null);
  }, []);
  return <Ctx.Provider value={{ id, aviso, definir, limpar }}>{children}</Ctx.Provider>;
}

export const useProfissionalAtual = () => useContext(Ctx);
