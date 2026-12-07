import { api } from "./api";
import type { Quarto, SituacaoQuarto } from "@/types/api";

export const quartosService = {
  listar: (situacao?: SituacaoQuarto) => api.get<Quarto[]>("/quartos", { situacao }),
  buscar: (numero: number) => api.get<Quarto>(`/quartos/${numero}`),
  criar: (q: { numeroIdentificacao: number; andar: number; capacidadeMaximaPacientes: number }) =>
    api.post<Quarto>("/quartos", q),
  atualizar: (numero: number, q: { numeroIdentificacao: number; andar: number; capacidadeMaximaPacientes: number }) =>
    api.put<Quarto>(`/quartos/${numero}`, q),
  remover: (numero: number) => api.delete(`/quartos/${numero}`),
  indicadores: () => api.get<Partial<Record<SituacaoQuarto, number>>>("/quartos/indicadores"),
  quantidade: (situacao: SituacaoQuarto) => api.get<number>("/quartos/quantidade", { situacao }),
};
