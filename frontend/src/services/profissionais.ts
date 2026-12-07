import { api } from "./api";
import type { Categoria, Especialidade, ProcedimentoCirurgico, Profissional, ProfissionalRequest, UUID } from "@/types/api";

export const profissionaisService = {
  listar: (filtros: { categoria?: Categoria; especialidade?: Especialidade } = {}) =>
    api.get<Profissional[]>("/profissionais", filtros),
  disponiveis: (data: string, horario: string, especialidade?: Especialidade) =>
    api.get<Profissional[]>("/profissionais/disponiveis", { data, horario, especialidade }),
  buscar: (id: UUID) => api.get<Profissional>(`/profissionais/${id}`),
  criar: (p: ProfissionalRequest) => api.post<Profissional>("/profissionais", p),
  atualizar: (id: UUID, p: ProfissionalRequest) => api.put<Profissional>(`/profissionais/${id}`, p),
  remover: (id: UUID) => api.delete(`/profissionais/${id}`),
  procedimentos: (id: UUID) => api.get<ProcedimentoCirurgico[]>(`/profissionais/${id}/procedimentos`),
  quantidadeAtendimentos: (id: UUID) => api.get<number>(`/profissionais/${id}/quantidade-atendimentos`),
};
