import { api } from "./api";
import type { SalaCirurgica } from "@/types/api";

export const salasService = {
  listar: () => api.get<SalaCirurgica[]>("/salas-cirurgicas"),
  buscar: (numero: number) => api.get<SalaCirurgica>(`/salas-cirurgicas/${numero}`),
  criar: (s: SalaCirurgica) => api.post<SalaCirurgica>("/salas-cirurgicas", s),
  atualizar: (numero: number, s: SalaCirurgica) => api.put<SalaCirurgica>(`/salas-cirurgicas/${numero}`, s),
  remover: (numero: number) => api.delete(`/salas-cirurgicas/${numero}`),
  // horario no formato HH:mm (o backend recusa segundos na query string)
  disponiveis: (data: string, horario: string, duracaoMinutos: number) =>
    api.get<SalaCirurgica[]>("/salas-cirurgicas/disponiveis", { data, horario, duracaoMinutos }),
};
