import type { Atendimento as AtendimentoApi } from "@/types/api";
import type { Atendimento as ItemAtendimento } from "@/components/atendimentos/ListaAtendimentos";
import { rotuloSituacao, rotuloPrioridade, rotuloEspecialidade, tipoPorModalidade } from "./rotulos";
import { formatarHora } from "./datas";

// A data continua em ISO: ListaAtendimentos formata na exibição e as telas ordenam por ela.
export function paraItemAtendimento(a: AtendimentoApi): ItemAtendimento {
  const base = {
    id: a.id,
    paciente: a.paciente.nome,
    profissional: a.profissionalSaude.nome,
    data: a.data,
    horario: formatarHora(a.horario),
    situacao: rotuloSituacao[a.situacao] ?? "Agendado",
  };
  switch (a.modalidade) {
    case "EMERGENCIA":
      return { ...base, tipo: "Emergência", prioridade: rotuloPrioridade[a.prioridade] };
    case "CONSULTA_ESPECIALIZADA":
      return { ...base, tipo: "Especializado", especialidade: rotuloEspecialidade[a.especialidade] };
    default:
      return { ...base, tipo: tipoPorModalidade[a.modalidade] as "Rotina" | "Cirurgia" | "Internação" };
  }
}
