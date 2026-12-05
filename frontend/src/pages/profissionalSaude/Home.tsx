import CardGraph from "@/components/CardGraph";
import CardStat from "@/components/CardStat";
import PageHeading from "@/components/PageHeading";
import { ChartColumn } from "lucide-react"

function Home() {
  return (
    <div>
      <PageHeading icon={ChartColumn} title="Dashboard" />
      {/* Dados de exemplo da página original. */}
      <div className="mx-5 mt-8 grid items-start gap-4 sm:grid-cols-2 md:mx-8 xl:grid-cols-3">
        <CardStat titulo="CONSULTAS DE HOJE" numero="8" texto="Pacientes agendados para hoje"/>
        <CardStat titulo="REALIZADAS NO MÊS" numero="124" texto="Total de atendimentos concluídos"/>
        <CardStat titulo="TOTAL AGENDADAS" numero="32" texto="Próximos compromissos marcados"/>
      </div>
      <CardGraph numSeg={12} numTer={25} numQua={18} numQui={30} numSex={22} larguraTotal />
    </div>
  );
}

export default Home;
