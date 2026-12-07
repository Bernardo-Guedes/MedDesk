import { api } from "./api";
import type { Paciente, PacienteRequest, Historico, Atendimento, UUID } from "@/types/api";

export const pacientesService = {
  listar: (nome?: string) => api.get<Paciente[]>("/pacientes", { nome }),
  buscar: (id: UUID) => api.get<Paciente>(`/pacientes/${id}`),
  buscarPorCpf: (cpf: string) => api.get<Paciente>(`/pacientes/cpf/${cpf}`),
  criar: (p: PacienteRequest) => api.post<Paciente>("/pacientes", p),
  atualizar: (id: UUID, p: PacienteRequest) => api.put<Paciente>(`/pacientes/${id}`, p),
  remover: (id: UUID) => api.delete(`/pacientes/${id}`),
  historico: (id: UUID) => api.get<Historico>(`/pacientes/${id}/historico`),
  atendimentos: (id: UUID, modalidade?: string, situacao?: string) =>
    api.get<Atendimento[]>(`/pacientes/${id}/atendimentos`, { modalidade, situacao }),
};
