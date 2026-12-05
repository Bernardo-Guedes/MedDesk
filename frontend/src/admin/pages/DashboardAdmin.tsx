import CartaoGrafico from "@/components/cartoes/CartaoGrafico";
import CartaoConsultasRealizadas from "@/components/cartoes/CartaoConsultasRealizadas";
import CartaoIndicador from "@/components/cartoes/CartaoIndicador";
import TituloPagina from "@/components/estrutura/TituloPagina";
import PainelAtendimentosPorProfissional from "@/components/atendimentos/PainelAtendimentosPorProfissional";
import SeletorFiltro from "@/components/interface/SeletorFiltro";
import { BedDouble, ChartColumn, ClipboardList, DoorOpen } from "lucide-react";
import { useState } from "react";

// DADOS DE EXEMPLO
const consultasRealizadasExemplo = { dia: "18", semana: "105", mes: "543" };
const quartosExemplo = { disponiveis: "6", ocupados: "18" };
const demandaSemanalExemplo = { numSeg: 10, numTer: 25, numQua: 20, numQui: 25, numSex: 25 };

const atendimentosPorModalidade = [
  { modalidade: "Rotina", total: 155 },
  { modalidade: "Especializado", total: 90 },
  { modalidade: "Emergência", total: 40 },
  { modalidade: "Cirurgia", total: 20 },
  { modalidade: "Internação", total: 35 },
];
///////////////////////////////////////


function DashboardAdmin() {
  const [modalidade, setModalidade] = useState(atendimentosPorModalidade[0]);

  return (
    <div className="flex min-h-full flex-col lg:h-full lg:min-h-0">
      <TituloPagina icone={ChartColumn} titulo="Dashboard" />
      <div className="grid flex-1 items-start gap-4 lg:min-h-0 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="min-w-0 lg:self-stretch lg:overflow-y-auto">
          <div className="mx-5 mt-8 grid items-start gap-4 sm:grid-cols-2 md:mx-8">
            <CartaoConsultasRealizadas totais={consultasRealizadasExemplo} />
            <div className="flex flex-col gap-3">
              <SeletorFiltro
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
              <CartaoIndicador
                titulo={`ATENDIMENTOS - ${modalidade.modalidade.toUpperCase()}`}
                numero={String(modalidade.total)}
                texto="Total de atendimentos"
                icone={ClipboardList}
              />
            </div>
            <hr className="my-4 border-slate-300 sm:col-span-2" />
            <CartaoIndicador titulo="QUARTOS DISPONÍVEIS" numero={quartosExemplo.disponiveis} texto="Quartos disponíveis para internação" icone={DoorOpen} variante="disponivel" />
            <CartaoIndicador titulo="QUARTOS OCUPADOS" numero={quartosExemplo.ocupados} texto="Quartos atualmente ocupados" icone={BedDouble} variante="ocupado" />
          </div>
          <CartaoGrafico {...demandaSemanalExemplo} larguraTotal />
        </div>
        <PainelAtendimentosPorProfissional />
      </div>
    </div>
  );
}

export default DashboardAdmin;
