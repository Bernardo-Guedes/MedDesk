import CartaoGrafico from "@/components/cartoes/CartaoGrafico";
import CartaoIndicador from "@/components/cartoes/CartaoIndicador";
import TituloPagina from "@/components/estrutura/TituloPagina";
import { Carregando, MensagemErro } from "@/components/interface/EstadoCarregamento";
import { CalendarCheck, CalendarClock, CalendarDays, ChartColumn } from "lucide-react";
import { useProfissionalAtual } from "@/admin/pages/ProfissionalAtual";
import { useApi } from "@/hooks/useApi";
import { atendimentosService } from "@/services/atendimentos";
import { demandaSemanal, hojeIso } from "@/utils/datas";

async function carregar(profissionalId: string) {
  // Uma única chamada alimenta todos os indicadores
  const atendimentos = await atendimentosService.listar({ profissionalId });
  const hoje = hojeIso();
  const mes = hoje.slice(0, 7);
  const consultas = atendimentos.filter((a) => a.modalidade === "CONSULTA_ROTINA" || a.modalidade === "CONSULTA_ESPECIALIZADA");

  return {
    hoje: String(atendimentos.filter((a) => a.data === hoje).length),
    realizadasNoMes: String(consultas.filter((c) => c.statusConsulta === "CONCLUIDA" && c.data.startsWith(mes)).length),
    agendadas: String(consultas.filter((c) =>
      (c.statusConsulta === "AGENDADA" || c.statusConsulta === "CONFIRMADA") && c.data >= hoje).length),
    demanda: demandaSemanal(atendimentos.map((a) => a.data)),
  };
}

function DashboardProfissional() {
  const { id } = useProfissionalAtual();
  const { dados, carregando, erro, recarregar } = useApi(() => carregar(id ?? ""), [id]);

  return (
    <div>
      <TituloPagina icone={ChartColumn} titulo="Dashboard" />
      {carregando ? (
        <Carregando />
      ) : erro || !dados ? (
        <MensagemErro mensagem={erro ?? "Erro inesperado."} aoTentarNovamente={recarregar} />
      ) : (
        <>
          <div className="mx-5 mt-8 grid items-start gap-4 sm:grid-cols-2 md:mx-8 xl:grid-cols-3">
            <CartaoIndicador titulo="ATENDIMENTOS DE HOJE" numero={dados.hoje} texto="Pacientes agendados para hoje" icone={CalendarDays} />
            <CartaoIndicador titulo="REALIZADAS NO MÊS" numero={dados.realizadasNoMes} texto="Consultas concluídas neste mês" icone={CalendarCheck} />
            <CartaoIndicador titulo="TOTAL AGENDADAS" numero={dados.agendadas} texto="Próximos compromissos marcados" icone={CalendarClock} />
          </div>
          <CartaoGrafico {...dados.demanda} larguraTotal />
        </>
      )}
    </div>
  );
}

export default DashboardProfissional;
