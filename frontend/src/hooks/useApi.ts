import { useCallback, useEffect, useRef, useState } from "react";
import { ErroApi } from "@/services/api";

// Estados de carregamento, erro e dados de uma busca na API.
// Rebusca sempre que algum valor de "deps" muda ou quando recarregar() é chamado;
// respostas de buscas antigas são descartadas.
export function useApi<T>(buscar: () => Promise<T>, deps: unknown[] = []) {
  const [dados, setDados] = useState<T | null>(null);
  const [falha, setFalha] = useState<{ mensagem: string; status: number | null } | null>(null);
  const [concluida, setConcluida] = useState<string | null>(null);
  const [versao, setVersao] = useState(0);
  const buscarAtual = useRef(buscar);

  useEffect(() => { buscarAtual.current = buscar; });

  const chave = `${JSON.stringify(deps)}#${versao}`;
  const carregando = concluida !== chave;

  useEffect(() => {
    let ativa = true;
    buscarAtual.current()
      .then((resultado) => {
        if (!ativa) return;
        setDados(resultado);
        setFalha(null);
        setConcluida(chave);
      })
      .catch((e: unknown) => {
        if (!ativa) return;
        setFalha({
          mensagem: e instanceof ErroApi ? e.message : "Erro inesperado.",
          status: e instanceof ErroApi ? e.status : null,
        });
        setConcluida(chave);
      });
    return () => { ativa = false; };
  }, [chave]);

  const recarregar = useCallback(() => setVersao((v) => v + 1), []);

  return {
    dados,
    setDados,
    carregando,
    erro: carregando ? null : falha?.mensagem ?? null,
    status: carregando ? null : falha?.status ?? null,
    recarregar,
  };
}

// Junta mensagem e detalhes de um erro da API para exibir junto a formulários e botões
export function mensagemDeErro(e: unknown) {
  return e instanceof ErroApi ? [e.message, ...e.detalhes].join(" · ") : "Erro inesperado.";
}
