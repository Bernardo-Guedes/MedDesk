import type { Categoria, Especialidade, Modalidade, Prioridade, Profissional } from "@/types/api";
import type { Situacao } from "@/components/atendimentos/ListaAtendimentos";
import type { TipoFiltro, TipoFormulario } from "@/components/atendimentos/SeletorTipoAtendimento";
import type { CategoriaProfissional } from "@/components/interface/SeloCategoria";

export const rotuloCategoria: Record<Categoria, CategoriaProfissional> = {
  CLINICO_GERAL: "Clínico Geral", ESPECIALISTA: "Especialista", CIRURGIAO: "Cirurgião",
};

export const rotuloEspecialidade: Record<Especialidade, string> = {
  CARDIOLOGIA: "Cardiologia", NEUROLOGIA: "Neurologia", ORTOPEDIA: "Ortopedia",
};

export const rotuloPrioridade: Record<Prioridade, "Crítica" | "Alta" | "Moderada" | "Baixa"> = {
  CRITICA: "Crítica", ALTA: "Alta", MODERADA: "Moderada", BAIXA: "Baixa",
};

// Filtro/lista (texto) <-> modalidade do backend
export const modalidadePorTipo: Record<TipoFiltro, Modalidade> = {
  "Rotina": "CONSULTA_ROTINA", "Especializado": "CONSULTA_ESPECIALIZADA",
  "Emergência": "EMERGENCIA", "Cirurgia": "PROCEDIMENTO_CIRURGICO",
  "Internação": "INTERNACAO",
};

export const tipoPorModalidade = Object.fromEntries(
  Object.entries(modalidadePorTipo).map(([t, m]) => [m, t])) as Record<Modalidade, TipoFiltro>;

// Formulário (valor) -> modalidade
export const modalidadePorFormulario: Record<TipoFormulario, Modalidade> = {
  rotina: "CONSULTA_ROTINA", especializado: "CONSULTA_ESPECIALIZADA",
  emergencia: "EMERGENCIA", cirurgia: "PROCEDIMENTO_CIRURGICO", internacao: "INTERNACAO",
};

// "situacao" do backend -> rótulo exibido
export const rotuloSituacao: Record<string, Situacao> = {
  AGENDADA: "Agendado", AGENDADO: "Agendado", CONFIRMADA: "Confirmado",
  EM_ATENDIMENTO: "Em atendimento", EM_ANDAMENTO: "Em andamento", INICIADO: "Em atendimento",
  CONCLUIDA: "Concluído", CONCLUIDO: "Concluído",
  CANCELADA: "Cancelado", CANCELADO: "Cancelado",
  NAO_COMPARECEU: "Não compareceu", AGUARDANDO_AVALIACAO: "Aguardando avaliação",
  ATIVA: "Internado", ALTA: "Alta",
};

// rótulo do filtro -> valores de "situacao" que ele cobre (para filtrar no cliente)
export const situacoesPorRotulo = Object.entries(rotuloSituacao).reduce(
  (acc, [enumValor, rotulo]) => ({ ...acc, [rotulo]: [...(acc[rotulo] ?? []), enumValor] }),
  {} as Record<string, string[]>);

// Texto curto exibido abaixo do nome do profissional (especialidade, atuação ou categoria)
export function cargoDoProfissional(p: Profissional) {
  if (p.categoria === "ESPECIALISTA" && p.especialidade) return rotuloEspecialidade[p.especialidade];
  if (p.categoria === "CIRURGIAO" && p.atuacaoCirurgica) return p.atuacaoCirurgica;
  return rotuloCategoria[p.categoria];
}
