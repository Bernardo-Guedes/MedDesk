import { useState } from "react";
import { ClipboardList } from "lucide-react";
import PainelFiltros from "@/components/interface/PainelFiltros";
import TituloPagina from "@/components/estrutura/TituloPagina";
import SeletorFiltro from "@/components/interface/SeletorFiltro";
import SeletorTipoAtendimento, { type TipoFiltro as Tipo } from "@/components/atendimentos/SeletorTipoAtendimento";
import ListaAtendimentos, { type Atendimento, type Prioridade, type Situacao } from "@/components/atendimentos/ListaAtendimentos";

const situacoesPorTipo: Record<Tipo, Situacao[]> = {
  Rotina: ["Agendado", "Confirmado", "Em atendimento", "Concluído", "Cancelado", "Não compareceu"],
  Especializado: ["Agendado", "Confirmado", "Em atendimento", "Concluído", "Cancelado", "Não compareceu"],
  Emergência: ["Aguardando avaliação", "Em atendimento", "Concluído"],
  Cirurgia: ["Agendado", "Em andamento", "Concluído", "Cancelado"],
  Internação: ["Internado", "Alta"],
};

const ordemPrioridade: Record<Prioridade, number> = {
  Crítica: 0,
  Alta: 1,
  Moderada: 2,
  Baixa: 3,
};

// DADOS DE EXEMPLO 
const atendimentos: Atendimento[] = [
  { id: 1, paciente: "Alice Martins", profissional: "Dra. Marina Costa", tipo: "Rotina", situacao: "Agendado", data: "2026-11-25", horario: "09:00" },
  { id: 2, paciente: "Luiza Gomes", profissional: "Dr. Carlos Sales", tipo: "Especializado", especialidade: "Pediatria", situacao: "Confirmado", data: "2026-11-26", horario: "10:00" },
  { id: 3, paciente: "Pedro Alves", profissional: "Dra. Marina Costa", tipo: "Emergência", situacao: "Aguardando avaliação", prioridade: "Baixa", data: "2026-11-20", horario: "09:00" },
  { id: 4, paciente: "Mariana Costa", profissional: "Dr. Roberto Almeida", tipo: "Emergência", situacao: "Em atendimento", prioridade: "Crítica", data: "2026-11-20", horario: "11:00" },
  { id: 5, paciente: "João Pereira", profissional: "Dr. Carlos Sales", tipo: "Emergência", situacao: "Aguardando avaliação", prioridade: "Alta", data: "2026-11-20", horario: "10:30" },
  { id: 6, paciente: "Ana Oliveira", profissional: "Dra. Marina Costa", tipo: "Emergência", situacao: "Aguardando avaliação", prioridade: "Alta", data: "2026-11-20", horario: "10:00" },
  { id: 7, paciente: "Beatriz Souza", profissional: "Dr. Carlos Sales", tipo: "Emergência", situacao: "Concluído", prioridade: "Moderada", data: "2026-11-20", horario: "08:00" },
  { id: 8, paciente: "Ricardo Lima", profissional: "Dr. Augusto Faria", tipo: "Cirurgia", situacao: "Agendado", data: "2026-11-27", horario: "08:00" },
  { id: 9, paciente: "Clara Santos", profissional: "Dra. Marina Costa", tipo: "Internação", situacao: "Internado", data: "2026-11-19", horario: "14:00" },
  { id: 10, paciente: "Miguel Rocha", profissional: "Dr. Roberto Almeida", tipo: "Internação", situacao: "Alta", data: "2026-11-18", horario: "15:00" },
  { id: 11, paciente: "Laura Ferreira", profissional: "Dra. Marina Costa", tipo: "Rotina", situacao: "Concluído", data: "2026-11-19", horario: "11:00" },
  { id: 12, paciente: "Carla Andrade", profissional: "Dr. Augusto Faria", tipo: "Cirurgia", situacao: "Em andamento", data: "2026-11-20", horario: "09:00" },
  { id: 13, paciente: "Paulo Moreira", profissional: "Dr. Augusto Faria", tipo: "Cirurgia", situacao: "Concluído", data: "2026-11-19", horario: "10:00" },
  { id: 14, paciente: "Sofia Almeida", profissional: "Dr. Augusto Faria", tipo: "Cirurgia", situacao: "Cancelado", data: "2026-11-21", horario: "14:00" },
  { id: 15, paciente: "Bruno Martins", profissional: "Dr. Roberto Almeida", tipo: "Especializado", especialidade: "Ortopedia", situacao: "Agendado", data: "2026-11-24", horario: "15:00" },
  { id: 16, paciente: "Carolina Lima", profissional: "Dr. Carlos Sales", tipo: "Especializado", especialidade: "Pediatria", situacao: "Agendado", data: "2026-11-23", horario: "09:00" },
];
///////////////////////////////////////

const especialidades = [...new Set(
  atendimentos.flatMap((atendimento) =>
    atendimento.tipo === "Especializado" ? [atendimento.especialidade] : [],
  ),
)].sort((a, b) => a.localeCompare(b, "pt-BR"));

function Atendimentos() {
  const [tipo, setTipo] = useState<Tipo>("Rotina");
  const [situacao, setSituacao] = useState("");
  const [prioridade, setPrioridade] = useState("");
  const [especialidade, setEspecialidade] = useState("");
  const [ordemData, setOrdemData] = useState<"recentes" | "antigos">("recentes");

  const situacoes = situacoesPorTipo[tipo];

  const filtrados = atendimentos
    .filter((atendimento) =>
      atendimento.tipo === tipo &&
      (!situacao || atendimento.situacao === situacao) &&
      (!prioridade || (atendimento.tipo === "Emergência" && atendimento.prioridade === prioridade)) &&
      (!especialidade || (atendimento.tipo === "Especializado" && atendimento.especialidade === especialidade)),
    )
    .sort((a, b) => {
      const comparacaoData = a.data.localeCompare(b.data) || a.horario.localeCompare(b.horario);
      if (a.tipo === "Emergência" && b.tipo === "Emergência") {
        return ordemPrioridade[a.prioridade] - ordemPrioridade[b.prioridade]
          || (ordemData === "recentes" ? -comparacaoData : comparacaoData);
      }
      return ordemData === "recentes" ? -comparacaoData : comparacaoData;
    });

  return (
    <div>
      <TituloPagina icone={ClipboardList} titulo="Atendimentos" />
      <div className="mx-5 my-8 md:mx-8">
        <PainelFiltros>
          <SeletorTipoAtendimento
            modo="filtro"
            valor={tipo}
            onChange={(valor) => {
              setTipo(valor);
              setSituacao("");
              setPrioridade("");
              setEspecialidade("");
              setOrdemData(valor === "Emergência" ? "antigos" : "recentes");
            }}
          />
          <div className="flex flex-wrap gap-4">
            <div className="w-full sm:w-auto">
              <SeletorFiltro
                id="situacao-atendimento"
                rotulo="Situação"
                valor={situacao}
                onChange={setSituacao}
                opcoes={[
                  { valor: "", texto: "Todas as situações" },
                  ...situacoes.map((item) => ({ valor: item, texto: item })),
                ]}
              />
            </div>
            <div className="w-full sm:w-auto">
              <SeletorFiltro
                id="ordem-data-atendimento"
                rotulo={tipo === "Emergência" ? "Data (mesma prioridade)" : "Ordenar por data"}
                valor={ordemData}
                onChange={(valor) => {
                  if (valor === "recentes" || valor === "antigos") setOrdemData(valor);
                }}
                opcoes={[
                  { valor: "recentes", texto: "Mais recentes" },
                  { valor: "antigos", texto: "Mais antigos" },
                ]}
              />
            </div>
            {tipo === "Especializado" && (
              <div className="w-full sm:w-auto">
                <SeletorFiltro
                  id="especialidade-atendimento"
                  rotulo="Especialidade"
                  valor={especialidade}
                  onChange={setEspecialidade}
                  opcoes={[
                    { valor: "", texto: "Todas as especialidades" },
                    ...especialidades.map((item) => ({ valor: item, texto: item })),
                  ]}
                />
              </div>
            )}
            {tipo === "Emergência" && (
              <div className="w-full sm:w-auto">
                <SeletorFiltro
                  id="prioridade-emergencia"
                  rotulo="Prioridade"
                  valor={prioridade}
                  onChange={setPrioridade}
                  opcoes={[
                    { valor: "", texto: "Todas as prioridades" },
                    ...Object.keys(ordemPrioridade).map((item) => ({ valor: item, texto: item })),
                  ]}
                />
              </div>
            )}
          </div>
        </PainelFiltros>
        <ListaAtendimentos atendimentos={filtrados} />
      </div>
    </div>
  );
}

export default Atendimentos;
