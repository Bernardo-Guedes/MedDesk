import { Link } from "react-router";
import ItemLista from "@/components/interface/ItemLista";
import SituacaoAtendimento, { type TipoSituacaoAtendimento } from "@/components/interface/SituacaoAtendimento";
import type { TipoFiltro as Tipo } from "./SeletorTipoAtendimento";

export type Situacao =
  | "Agendado"
  | "Confirmado"
  | "Em atendimento"
  | "Em andamento"
  | "Concluído"
  | "Cancelado"
  | "Não compareceu"
  | "Aguardando avaliação"
  | "Internado"
  | "Alta";
export type Prioridade = "Crítica" | "Alta" | "Moderada" | "Baixa";

export type Atendimento = {
  id: number;
  paciente: string;
  profissional: string;
  data: string;
  horario: string;
  situacao: Situacao;
} & (
  | { tipo: "Emergência"; prioridade: Prioridade }
  | { tipo: "Especializado"; especialidade: string }
  | { tipo: Exclude<Tipo, "Emergência" | "Especializado"> }
);

const estilosSituacao: Record<Situacao, TipoSituacaoAtendimento> = {
  Agendado: "agendada",
  Confirmado: "agendada",
  "Em atendimento": "emAndamento",
  "Em andamento": "emAndamento",
  Concluído: "concluida",
  Cancelado: "cancelada",
  "Não compareceu": "naoCompareceu",
  "Aguardando avaliação": "neutro",
  Internado: "emAndamento",
  Alta: "concluida",
};

export default function ListaAtendimentos({ atendimentos }: { atendimentos: Atendimento[] }) {
  return (
    atendimentos.length ? (
      <ul className="flex flex-col gap-3" aria-label="Lista de atendimentos">
        {atendimentos.map((atendimento) => {
          const item = (
            <ItemLista
              nome={atendimento.paciente}
              cargo={`${atendimento.tipo} - ${atendimento.profissional}`}
              imagem={null}
              compacto
              destaque={<SituacaoAtendimento texto={atendimento.situacao} status={estilosSituacao[atendimento.situacao]} />}
              detalhes={[
                `${atendimento.data.split("-").reverse().join("/")} às ${atendimento.horario}`,
                ...(atendimento.tipo === "Especializado" ? [atendimento.especialidade] : []),
                ...(atendimento.tipo === "Emergência" ? [`Prioridade: ${atendimento.prioridade}`] : []),
              ]}
            />
          );

          return (
            <li key={atendimento.id}>
              {atendimento.tipo === "Rotina" || atendimento.tipo === "Especializado" ? (
                <Link
                  to={`/admin/consultas/${atendimento.id}`}
                  aria-label={`Ver detalhes da consulta de ${atendimento.paciente}`}
                  className="block rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-principal sm:rounded-full"
                >
                  {item}
                </Link>
              ) : item}
            </li>
          );
        })}
      </ul>
    ) : (
      <p role="status" className="rounded-xl bg-white p-5 text-slate-600">
        Nenhum atendimento encontrado para os filtros selecionados.
      </p>
    )
  );
}
