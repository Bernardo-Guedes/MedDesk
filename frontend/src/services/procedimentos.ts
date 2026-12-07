import { api } from "./api";
import type { ProcedimentoCirurgico, StatusProcedimento, UUID } from "@/types/api";

export const procedimentosService = {
  criar: (b: {
    pacienteId: UUID; cirurgiaoId: UUID; numeroSalaCirurgica: number;
    data: string; horario: string; duracaoPrevistaMinutos: number;
    descricao: string; tipo: string;
  }) => api.post<ProcedimentoCirurgico>("/procedimentos", b),
  listar: (status?: StatusProcedimento, cirurgiaoId?: UUID) =>
    api.get<ProcedimentoCirurgico[]>("/procedimentos", { status, cirurgiaoId }),
  buscar: (id: UUID) => api.get<ProcedimentoCirurgico>(`/procedimentos/${id}`),
  iniciar: (id: UUID) => api.patch<ProcedimentoCirurgico>(`/procedimentos/${id}/iniciar`),
  concluir: (id: UUID) => api.patch<ProcedimentoCirurgico>(`/procedimentos/${id}/concluir`),
  cancelar: (id: UUID) => api.patch<ProcedimentoCirurgico>(`/procedimentos/${id}/cancelar`),
  observacoesPre: (id: UUID, observacao: string) =>
    api.patch<ProcedimentoCirurgico>(`/procedimentos/${id}/observacoes-pre`, { observacao }),
  observacoesPos: (id: UUID, observacao: string) =>
    api.patch<ProcedimentoCirurgico>(`/procedimentos/${id}/observacoes-pos`, { observacao }),
};
