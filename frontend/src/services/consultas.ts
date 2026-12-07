import { api } from "./api";
import type { ConsultaRotina, ConsultaEspecializada, UUID } from "@/types/api";

export type Consulta = ConsultaRotina | ConsultaEspecializada;

export const consultasService = {
  listar: (status?: string, profissionalId?: UUID) =>
    api.get<Consulta[]>("/consultas", { status, profissionalId }),
  buscar: (id: UUID) => api.get<Consulta>(`/consultas/${id}`),
  agendarRotina: (b: { pacienteId: UUID; profissionalId: UUID; data: string; horario: string; motivo: string }) =>
    api.post<ConsultaRotina>("/consultas/rotina", b),
  encaminhar: (b: { consultaOrigemId: UUID; especialistaId: UUID; especialidade: string; data: string; horario: string }) =>
    api.post<ConsultaEspecializada>("/consultas/encaminhamentos", b),
  confirmar: (id: UUID) => api.patch<Consulta>(`/consultas/${id}/confirmar`),
  iniciar: (id: UUID) => api.patch<Consulta>(`/consultas/${id}/iniciar`),
  concluir: (id: UUID) => api.patch<Consulta>(`/consultas/${id}/concluir`),
  cancelar: (id: UUID) => api.patch<Consulta>(`/consultas/${id}/cancelar`),
  ausencia: (id: UUID) => api.patch<Consulta>(`/consultas/${id}/ausencia`),
  reagendar: (id: UUID, data: string, horario: string) =>
    api.patch<Consulta>(`/consultas/${id}/reagendar`, { data, horario }),
  observacoes: (id: UUID, observacao: string) =>
    api.patch<Consulta>(`/consultas/${id}/observacoes`, { observacao }),
  realizadas: (inicio: string, fim: string) =>
    api.get<number>("/consultas/realizadas", { inicio, fim }),
};
