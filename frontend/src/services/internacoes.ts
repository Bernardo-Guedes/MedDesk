import { api } from "./api";
import type { Internacao, UUID } from "@/types/api";

export const internacoesService = {
  criar: (b: { pacienteId: UUID; profissionalId: UUID; numeroQuarto: number; dataPrevistaAlta: string; observacoes?: string }) =>
    api.post<Internacao>("/internacoes", b),
  listar: (filtros: { ativas?: boolean; numeroQuarto?: number } = {}) =>
    api.get<Internacao[]>("/internacoes", filtros),
  buscar: (id: UUID) => api.get<Internacao>(`/internacoes/${id}`),
  alta: (id: UUID) => api.patch<Internacao>(`/internacoes/${id}/alta`),
  observacoes: (id: UUID, observacao: string) =>
    api.patch<Internacao>(`/internacoes/${id}/observacoes`, { observacao }),
};
