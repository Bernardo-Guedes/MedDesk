import { useState } from "react";
import RegistroHistorico from "./RegistroHistorico";
import { useApi } from "@/hooks/useApi";
import { pacientesService } from "@/services/pacientes";
import type { Atendimento, Internacao } from "@/types/api";
import { formatarData, formatarHora } from "@/utils/datas";
import { rotuloSituacao } from "@/utils/rotulos";
import type { TipoSituacaoAtendimento } from "@/components/interface/SituacaoAtendimento";

type AbaHistorico = "consultas" | "internacoes";

const estiloSituacao: Record<string, TipoSituacaoAtendimento> = {
  AGENDADA: "agendada", CONFIRMADA: "agendada", EM_ATENDIMENTO: "emAndamento",
  CONCLUIDA: "concluida", CANCELADA: "cancelada", NAO_COMPARECEU: "naoCompareceu",
};

const maisRecentes = (a: Atendimento, b: Atendimento) =>
  (b.data + b.horario).localeCompare(a.data + a.horario);

export default function HistoricoPaciente({ pacienteId }: { pacienteId: string }) {
  const [abaAtiva, setAbaAtiva] = useState<AbaHistorico>("consultas");
  const { dados: historico, carregando, erro } = useApi(() => pacientesService.historico(pacienteId), [pacienteId]);

  const atendimentos = historico?.atendimentos ?? [];
  const consultas = atendimentos
    .filter((a) => a.modalidade === "CONSULTA_ROTINA" || a.modalidade === "CONSULTA_ESPECIALIZADA")
    .sort(maisRecentes);
  const internacoes = atendimentos
    .filter((a): a is Internacao => a.modalidade === "INTERNACAO")
    .sort(maisRecentes);

  return (
    <section>
      <h2 className="mb-5 text-xl font-semibold text-principal">
        Histórico de Atendimentos
      </h2>

      {carregando ? (
        <p role="status" className="rounded-xl bg-white p-5 text-slate-600">Carregando histórico...</p>
      ) : erro ? (
        <p role="alert" className="rounded-xl bg-red-50 p-5 text-red-700">{erro}</p>
      ) : historico?.vazio ? (
        <p role="status" className="rounded-xl bg-white p-5 text-slate-600">Nenhum registro no histórico.</p>
      ) : (
        <>
          <div
            className="mb-5 flex w-fit gap-2 rounded-xl bg-slate-200 p-1"
            role="tablist"
            aria-label="Tipo de histórico"
          >
            <button
              id="aba-consultas"
              type="button"
              role="tab"
              aria-selected={abaAtiva === "consultas"}
              aria-controls="painel-consultas"
              onClick={() => setAbaAtiva("consultas")}
              className={`rounded-lg px-4 py-2 font-semibold transition-colors ${
                abaAtiva === "consultas"
                  ? "bg-white text-principal shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Consultas ({consultas.length})
            </button>
            <button
              id="aba-internacoes"
              type="button"
              role="tab"
              aria-selected={abaAtiva === "internacoes"}
              aria-controls="painel-internacoes"
              onClick={() => setAbaAtiva("internacoes")}
              className={`rounded-lg px-4 py-2 font-semibold transition-colors ${
                abaAtiva === "internacoes"
                  ? "bg-white text-principal shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Internações ({internacoes.length})
            </button>
          </div>

          <div
            id="painel-consultas"
            role="tabpanel"
            aria-labelledby="aba-consultas"
            hidden={abaAtiva !== "consultas"}
            className="flex flex-col gap-3"
          >
            {consultas.length ? consultas.map((consulta) => (
              <RegistroHistorico
                key={consulta.id}
                titulo={consulta.profissionalSaude.nome}
                status={rotuloSituacao[consulta.situacao] ?? consulta.situacao}
                statusAtendimento={estiloSituacao[consulta.situacao] ?? "neutro"}
                detalhes={[formatarHora(consulta.horario), formatarData(consulta.data)]}
                to={`/admin/consultas/${consulta.id}?origem=historico`}
              />
            )) : (
              <p role="status" className="rounded-xl bg-white p-5 text-slate-600">Nenhuma consulta registrada.</p>
            )}
          </div>

          <div
            id="painel-internacoes"
            role="tabpanel"
            aria-labelledby="aba-internacoes"
            hidden={abaAtiva !== "internacoes"}
            className="flex flex-col gap-3"
          >
            {internacoes.length ? internacoes.map((internacao) => (
              <RegistroHistorico
                key={internacao.id}
                titulo={`Quarto ${internacao.quarto.numeroIdentificacao}`}
                status={internacao.ativa ? "Em andamento" : "Alta"}
                statusAtendimento={internacao.ativa ? "emAndamento" : "concluida"}
                detalhes={[
                  `Entrada ${formatarData(internacao.dataEntrada)}`,
                  ...(internacao.dataEfetivaAlta ? [`Alta ${formatarData(internacao.dataEfetivaAlta)}`] : []),
                ]}
                to={internacao.ativa ? `/admin/internacoes/quartos/${internacao.quarto.numeroIdentificacao}` : undefined}
              />
            )) : (
              <p role="status" className="rounded-xl bg-white p-5 text-slate-600">Nenhuma internação registrada.</p>
            )}
          </div>

          {historico && historico.informacoesRelevantes.length > 0 && (
            <div className="mt-6 rounded-xl bg-white p-5 shadow-sm">
              <h3 className="mb-3 font-semibold text-principal">Informações relevantes</h3>
              <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
                {historico.informacoesRelevantes.map((info, i) => <li key={i}>{info}</li>)}
              </ul>
            </div>
          )}
        </>
      )}
    </section>
  );
}
