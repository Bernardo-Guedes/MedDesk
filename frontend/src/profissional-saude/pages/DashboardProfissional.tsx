import CartaoGrafico from "@/components/cartoes/CartaoGrafico";
import CartaoIndicador from "@/components/cartoes/CartaoIndicador";
import TituloPagina from "@/components/estrutura/TituloPagina";
import { CalendarCheck, CalendarClock, CalendarDays, ChartColumn } from "lucide-react";

// DADOS DE EXEMPLO
const consultasExemplo = { hoje: "8", realizadasNoMes: "124", agendadas: "32" };
const demandaSemanalExemplo = { numSeg: 12, numTer: 25, numQua: 18, numQui: 30, numSex: 22 };
///////////////////////////////////////

function DashboardProfissional() {
  return (
    <div>
      <TituloPagina icone={ChartColumn} titulo="Dashboard" />
      <div className="mx-5 mt-8 grid items-start gap-4 sm:grid-cols-2 md:mx-8 xl:grid-cols-3">
        <CartaoIndicador titulo="CONSULTAS DE HOJE" numero={consultasExemplo.hoje} texto="Pacientes agendados para hoje" icone={CalendarDays} />
        <CartaoIndicador titulo="REALIZADAS NO MÊS" numero={consultasExemplo.realizadasNoMes} texto="Total de atendimentos concluídos" icone={CalendarCheck} />
        <CartaoIndicador titulo="TOTAL AGENDADAS" numero={consultasExemplo.agendadas} texto="Próximos compromissos marcados" icone={CalendarClock} />
      </div>
      <CartaoGrafico {...demandaSemanalExemplo} larguraTotal />
    </div>
  );
}

export default DashboardProfissional;
