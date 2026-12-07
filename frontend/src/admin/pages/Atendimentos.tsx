import { useState } from "react";
import { ClipboardList } from "lucide-react";
import { Carregando, MensagemErro } from "@/components/interface/EstadoCarregamento";
import { useApi } from "@/hooks/useApi";
import { atendimentosService } from "@/services/atendimentos";
import { paraItemAtendimento } from "@/utils/adaptadores";
import PainelFiltros from "@/components/interface/PainelFiltros";
import TituloPagina from "@/components/estrutura/TituloPagina";
import SeletorFiltro from "@/components/interface/SeletorFiltro";
import SeletorTipoAtendimento, { type TipoFiltro as Tipo } from "@/components/atendimentos/SeletorTipoAtendimento";
import ListaAtendimentos, { type Prioridade, type Situacao } from "@/components/atendimentos/ListaAtendimentos";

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

function Atendimentos() {
  const [tipo, setTipo] = useState<Tipo>("Rotina");
  const [situacao, setSituacao] = useState("");
  const [prioridade, setPrioridade] = useState("");
  const [especialidade, setEspecialidade] = useState("");
  const [ordemData, setOrdemData] = useState<"recentes" | "antigos">("recentes");
  const { dados, carregando, erro, recarregar } = useApi(
    async () => (await atendimentosService.listar()).map(paraItemAtendimento), []);
  const atendimentos = dados ?? [];
  const especialidades = [...new Set(
    atendimentos.flatMap((atendimento) =>
      atendimento.tipo === "Especializado" ? [atendimento.especialidade] : [],
    ),
  )].sort((a, b) => a.localeCompare(b, "pt-BR"));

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
        {carregando ? (
          <Carregando />
        ) : erro ? (
          <MensagemErro mensagem={erro} aoTentarNovamente={recarregar} />
        ) : (
          <ListaAtendimentos atendimentos={filtrados} />
        )}
      </div>
    </div>
  );
}

export default Atendimentos;
