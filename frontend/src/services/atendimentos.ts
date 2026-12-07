import { api } from "./api";
import type { Atendimento, IndicadorProfissional, Modalidade, UUID } from "@/types/api";

export const atendimentosService = {
  listar: (filtros: { pacienteId?: UUID; profissionalId?: UUID; modalidade?: Modalidade; situacao?: string } = {}) =>
    api.get<Atendimento[]>("/atendimentos", filtros),
  porModalidade: () => api.get<Partial<Record<Modalidade, number>>>("/atendimentos/indicadores/modalidade"),
  porProfissional: () => api.get<IndicadorProfissional[]>("/atendimentos/indicadores/profissional"),
};
