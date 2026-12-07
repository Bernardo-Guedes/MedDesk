export type UUID = string;
export type Categoria = "CLINICO_GERAL" | "ESPECIALISTA" | "CIRURGIAO";
export type Especialidade = "CARDIOLOGIA" | "NEUROLOGIA" | "ORTOPEDIA";
export type Prioridade = "BAIXA" | "MODERADA" | "ALTA" | "CRITICA";
export type Modalidade = "CONSULTA_ROTINA" | "CONSULTA_ESPECIALIZADA" | "EMERGENCIA"| "PROCEDIMENTO_CIRURGICO" | "INTERNACAO";
export type StatusConsulta = "AGENDADA" | "CONFIRMADA" | "EM_ATENDIMENTO"| "CONCLUIDA" | "CANCELADA" | "NAO_COMPARECEU";
export type StatusEmergencia = "AGUARDANDO_AVALIACAO" | "INICIADO" | "CONCLUIDO";
export type StatusProcedimento = "AGENDADO" | "EM_ANDAMENTO" | "CONCLUIDO" | "CANCELADO";
export type StatusInternacao = "ATIVA" | "ALTA";
export type SituacaoQuarto = "DISPONIVEL" | "OCUPADO";

export interface Paciente {
    id: UUID; nome: string; cpf: string; // cpf: 11 dígitos, sem máscara
    dataNascimento: string; // "1990-05-20"
    telefone: string; endereco: string; email: string;
}

export type PacienteRequest = Omit<Paciente, "id">;

export interface Profissional {
    id: UUID; nome: string; registroProfissional: string;
    telefone: string; email: string; categoria: Categoria;
    especialidade?: Especialidade; // só ESPECIALISTA
    atuacaoCirurgica?: string; // só CIRURGIAO
}

export type ProfissionalRequest = Omit<Profissional, "id">;

interface AtendimentoBase {
    id: UUID; modalidade: Modalidade;
    situacao: string; // nome do enum do status, em todas as modalidades
    duracaoMinutos: number;
    paciente: Paciente; profissionalSaude: Profissional;
    data: string; // "2026-12-07"
    horario: string; // "14:30:00" (volta com segundos)
    observacoes?: string | null;
}

export interface ConsultaRotina extends AtendimentoBase {
    modalidade: "CONSULTA_ROTINA"; statusConsulta: StatusConsulta; motivo: string;
}

export interface ConsultaEspecializada extends AtendimentoBase {
    modalidade: "CONSULTA_ESPECIALIZADA"; statusConsulta: StatusConsulta;
    especialidade: Especialidade; consultaOrigem?: ConsultaRotina;
}

export interface Emergencia extends AtendimentoBase {
    modalidade: "EMERGENCIA"; prioridade: Prioridade; statusEmergencia: StatusEmergencia;
}

export interface SalaCirurgica { numero: number; andar: number; }

export interface ProcedimentoCirurgico extends AtendimentoBase {
    modalidade: "PROCEDIMENTO_CIRURGICO"; statusProcedimentoCirurgico: StatusProcedimento;
    salaCirurgica: SalaCirurgica; duracaoPrevistaMinutos?: number; // o JSON traz a duração em duracaoMinutos
    descricao: string; tipo: string;
    observacoesPreOperatorias?: string; observacoesPosOperatorias?: string;
    dataEfetiva?: string | null; horarioEfetivo?: string | null;
}

export interface Quarto {
    numeroIdentificacao: number; andar: number;
    capacidadeMaximaPacientes: number; situacaoAtual: SituacaoQuarto;
    pacientes: Paciente[]; vagasDisponiveis: number;
}

export interface Internacao extends AtendimentoBase {
    modalidade: "INTERNACAO"; quarto: Quarto;
    dataEntrada: string; dataPrevistaAlta: string;
    dataEfetivaAlta?: string | null; ativa: boolean;
}

export type Atendimento = ConsultaRotina | ConsultaEspecializada | Emergencia| ProcedimentoCirurgico | Internacao;

export interface Historico {
    id: UUID; atendimentos: Atendimento[];
    informacoesRelevantes: string[]; vazio: boolean;
}

export interface IndicadorProfissional {
    profissionalId: UUID; nome: string; categoria: Categoria; quantidadeAtendimentos: number;
}