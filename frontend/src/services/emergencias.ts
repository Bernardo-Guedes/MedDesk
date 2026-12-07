import { api } from "./api";
import type { Emergencia, Prioridade, StatusEmergencia, UUID } from "@/types/api";

export const emergenciasService = {
  criar: (b: { pacienteId: UUID; profissionalId: UUID; prioridade: Prioridade }) =>
    api.post<Emergencia>("/emergencias", b),
  listar: (status?: StatusEmergencia) => api.get<Emergencia[]>("/emergencias", { status }),
  buscar: (id: UUID) => api.get<Emergencia>(`/emergencias/${id}`),
  iniciar: (id: UUID) => api.patch<Emergencia>(`/emergencias/${id}/iniciar`),
  concluir: (id: UUID) => api.patch<Emergencia>(`/emergencias/${id}/concluir`),
  observacoes: (id: UUID, observacao: string) =>
    api.patch<Emergencia>(`/emergencias/${id}/observacoes`, { observacao }),
};
