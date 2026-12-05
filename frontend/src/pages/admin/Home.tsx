import CardGraph from "@/components/CardGraph";
import CardConsultasRealizadas from "@/components/CardConsultasRealizadas";
import CardStat from "@/components/CardStat";
import PageHeading from "@/components/PageHeading";
import BadgeCategoria, { type CategoriaProfissional } from "@/components/ui/BadgeCategoria";
import SelectFiltro from "@/components/ui/SelectFiltro";
import { BedDouble, ChartColumn, ClipboardList, DoorOpen, UsersRound } from "lucide-react";
import { useState } from "react";

// Totais de exemplo por modalidade.
const atendimentosPorModalidade = [
  { modalidade: "Rotina", total: 155 },
  { modalidade: "Especializado", total: 90 },
  { modalidade: "Emergência", total: 40 },
  { modalidade: "Cirurgia", total: 20 },
  { modalidade: "Internação", total: 35 },
];

// Profissionais e totais de atendimentos de exemplo.
const atendimentosPorProfissional: {
  nome: string;
  categoria: CategoriaProfissional;
  total: number;
}[] = [
  { nome: "Dr. Carlos Sales", categoria: "Especialista", total: 32 },
  { nome: "Dr. Roberto Almeida", categoria: "Especialista", total: 28 },
  { nome: "Dr. Augusto Faria", categoria: "Cirurgião", total: 20 },
  { nome: "Dra. Marina Costa", categoria: "Clínico Geral", total: 35 },
  { nome: "Dra. Helena Martins", categoria: "Especialista", total: 24 },
  { nome: "Dr. Rafael Oliveira", categoria: "Clínico Geral", total: 30 },
  { nome: "Dra. Beatriz Santos", categoria: "Cirurgião", total: 18 },
];

const profissionaisOrdenados = [...atendimentosPorProfissional].sort((a, b) => b.total - a.total);
const maiorTotal = Math.max(1, ...profissionaisOrdenados.map(({ total }) => total));

function Home() {
  const [modalidade, setModalidade] = useState(atendimentosPorModalidade[0]);

  return (
    <div className="flex min-h-full flex-col lg:h-full lg:min-h-0">
      <PageHeading icon={ChartColumn} title="Dashboard" />
      <div className="grid flex-1 items-start gap-4 lg:min-h-0 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="min-w-0 lg:self-stretch lg:overflow-y-auto">
          <div className="mx-5 mt-8 grid items-start gap-4 sm:grid-cols-2 md:mx-8">
            {/* Totais de consultas realizadas de exemplo. */}
            <CardConsultasRealizadas totais={{ dia: "18", semana: "105", mes: "543" }}/>
            <div className="flex flex-col gap-3">
              <SelectFiltro
                id="filtro-modalidade"
                rotulo="Modalidade do atendimento"
                valor={modalidade.modalidade}
                onChange={(valor) => {
                  const selecionada = atendimentosPorModalidade.find((item) => item.modalidade === valor);
                  if (selecionada) setModalidade(selecionada);
                }}
                opcoes={atendimentosPorModalidade.map((item) => ({
                  valor: item.modalidade,
                  texto: item.modalidade,
                }))}
              />
              <CardStat
                titulo={`ATENDIMENTOS - ${modalidade.modalidade.toUpperCase()}`}
                numero={String(modalidade.total)}
                texto="Total de atendimentos"
                icone={ClipboardList}
              />
            </div>
            <hr className="my-4 border-slate-300 sm:col-span-2" />
            {/* Quantidades de quartos de exemplo. */}
            <CardStat titulo="QUARTOS DISPONÍVEIS" numero="6" texto="Quartos disponíveis para internação" icone={DoorOpen} variante="disponivel"/>
            <CardStat titulo="QUARTOS OCUPADOS" numero="18" texto="Quartos atualmente ocupados" icone={BedDouble} variante="ocupado"/>
          </div>
          {/* Valores de exemplo para a demanda semanal. */}
          <CardGraph numSeg={10} numTer={25} numQua={20} numQui={25} numSex={25} larguraTotal />
        </div>
        <section
          aria-labelledby="atendimentos-profissional"
          className="mx-5 mb-5 mt-8 flex min-w-0 flex-col rounded-2xl bg-white p-5 shadow-md shadow-slate-900/10 md:mx-8 lg:ml-0 lg:min-h-0 lg:self-stretch"
        >
          <h2 id="atendimentos-profissional" className="flex items-center gap-3 text-lg font-semibold text-principal">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-100">
              <UsersRound size={22} aria-hidden="true" />
            </span>
            Atendimentos por profissional
          </h2>
          <ol
            aria-labelledby="atendimentos-profissional"
            tabIndex={0}
            className="mt-3 divide-y divide-slate-100 lg:min-h-0 lg:overflow-y-auto lg:pr-2"
          >
            {profissionaisOrdenados.map(({ nome, categoria, total }) => (
              <li key={nome} className="py-3">
                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-800">{nome}</p>
                    <div className="mt-1.5">
                      <BadgeCategoria categoria={categoria} />
                    </div>
                  </div>
                  <p className="text-right text-xs text-slate-600">
                    <span className="block text-2xl font-bold leading-tight tabular-nums text-principal">{total}</span>
                    atendimentos
                  </p>
                </div>
                <div aria-hidden="true" className="mt-3 h-1.5 overflow-hidden rounded-full bg-blue-50">
                  <div className="h-full rounded-full bg-principal" style={{ width: `${total / maiorTotal * 100}%` }} />
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}

export default Home;
