import CartaoGrafico from "@/components/cartoes/CartaoGrafico";
import CartaoConsultasRealizadas from "@/components/cartoes/CartaoConsultasRealizadas";
import CartaoIndicador from "@/components/cartoes/CartaoIndicador";
import TituloPagina from "@/components/estrutura/TituloPagina";
import PainelAtendimentosPorProfissional from "@/components/atendimentos/PainelAtendimentosPorProfissional";
import SeletorFiltro from "@/components/interface/SeletorFiltro";
import { Carregando, MensagemErro } from "@/components/interface/EstadoCarregamento";
import { BedDouble, ChartColumn, ClipboardList, DoorOpen } from "lucide-react";
import { useState } from "react";
import { useApi } from "@/hooks/useApi";
import { consultasService } from "@/services/consultas";
import { quartosService } from "@/services/quartos";
import { atendimentosService } from "@/services/atendimentos";
import { demandaSemanal, hojeIso, mesAtual, semanaDe } from "@/utils/datas";
import { modalidadePorTipo, rotuloCategoria } from "@/utils/rotulos";
import type { TipoFiltro } from "@/components/atendimentos/SeletorTipoAtendimento";

const modalidades = Object.keys(modalidadePorTipo) as TipoFiltro[];

async function carregarIndicadores() {
  const hoje = hojeIso();
  const semana = semanaDe();
  const mes = mesAtual();

  const [dia, naSemana, noMes, quartos, atendimentos, porModalidade] = await Promise.all([
    consultasService.realizadas(hoje, hoje),
    consultasService.realizadas(semana.inicio, semana.fim),
    consultasService.realizadas(mes.inicio, mes.fim),
    quartosService.indicadores(),
    atendimentosService.listar(),
    atendimentosService.porModalidade(),
  ]);

  return {
    consultasRealizadas: { dia: String(dia), semana: String(naSemana), mes: String(noMes) },
    quartos: { disponiveis: String(quartos.DISPONIVEL ?? 0), ocupados: String(quartos.OCUPADO ?? 0) },
    demanda: demandaSemanal(atendimentos.map((a) => a.data)),
    porModalidade: modalidades.map((tipo) => ({ modalidade: tipo, total: porModalidade[modalidadePorTipo[tipo]] ?? 0 })),
  };
}

async function carregarPorProfissional() {
  // O indicador já traz a categoria (ajuste 6.2 do backend): uma chamada só.
  const indicadores = await atendimentosService.porProfissional();
  return indicadores.map((i) => ({
    id: i.profissionalId,
    nome: i.nome,
    categoria: rotuloCategoria[i.categoria] ?? "Clínico Geral",
    total: i.quantidadeAtendimentos,
  }));
}

function DashboardAdmin() {
  const [modalidade, setModalidade] = useState<TipoFiltro>("Rotina");
  const indicadores = useApi(carregarIndicadores, []);
  const porProfissional = useApi(carregarPorProfissional, []);
  const dados = indicadores.dados;
  const totalModalidade = dados?.porModalidade.find((item) => item.modalidade === modalidade)?.total ?? 0;

  return (
    <div className="flex min-h-full flex-col lg:h-full lg:min-h-0">
      <TituloPagina icone={ChartColumn} titulo="Dashboard" />
      <div className="grid flex-1 items-start gap-4 lg:min-h-0 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="min-w-0 lg:self-stretch lg:overflow-y-auto">
          {indicadores.carregando ? (
            <Carregando />
          ) : indicadores.erro || !dados ? (
            <MensagemErro mensagem={indicadores.erro ?? "Erro inesperado."} aoTentarNovamente={indicadores.recarregar} />
          ) : (
            <>
              <div className="mx-5 mt-8 grid items-start gap-4 sm:grid-cols-2 md:mx-8">
                <CartaoConsultasRealizadas totais={dados.consultasRealizadas} />
                <div className="flex flex-col gap-3">
                  <SeletorFiltro
                    id="filtro-modalidade"
                    rotulo="Modalidade do atendimento"
                    valor={modalidade}
                    onChange={(valor) => {
                      if (modalidades.includes(valor as TipoFiltro)) setModalidade(valor as TipoFiltro);
                    }}
                    opcoes={modalidades.map((item) => ({ valor: item, texto: item }))}
                  />
                  <CartaoIndicador
                    titulo={`ATENDIMENTOS - ${modalidade.toUpperCase()}`}
                    numero={String(totalModalidade)}
                    texto="Total de atendimentos"
                    icone={ClipboardList}
                  />
                </div>
                <hr className="my-4 border-slate-300 sm:col-span-2" />
                <CartaoIndicador titulo="QUARTOS DISPONÍVEIS" numero={dados.quartos.disponiveis} texto="Quartos com vagas para internação" icone={DoorOpen} variante="disponivel" />
                <CartaoIndicador titulo="QUARTOS OCUPADOS" numero={dados.quartos.ocupados} texto="Quartos sem vagas (lotados)" icone={BedDouble} variante="ocupado" />
              </div>
              <CartaoGrafico {...dados.demanda} larguraTotal />
            </>
          )}
        </div>
        <PainelAtendimentosPorProfissional
          linhas={porProfissional.dados ?? []}
          carregando={porProfissional.carregando}
          erro={porProfissional.erro}
        />
      </div>
    </div>
  );
}

export default DashboardAdmin;
