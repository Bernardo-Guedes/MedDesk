import { useId, useState } from "react";
import { CalendarCheck } from "lucide-react";
import CartaoIndicador from "./CartaoIndicador";
import SeletorFiltro from "@/components/interface/SeletorFiltro";

type Periodo = "dia" | "semana" | "mes";

interface CartaoConsultasRealizadasProps {
  totais: Record<Periodo, string>;
}

const opcoes = [
  { valor: "dia", texto: "Hoje" },
  { valor: "semana", texto: "Esta semana" },
  { valor: "mes", texto: "Este mês" },
];

const titulos: Record<Periodo, string> = {
  dia: "REALIZADAS HOJE",
  semana: "REALIZADAS NA SEMANA",
  mes: "REALIZADAS NO MÊS",
};

function CartaoConsultasRealizadas({ totais }: CartaoConsultasRealizadasProps) {
  const [periodo, setPeriodo] = useState<Periodo>("mes");
  const id = useId();

  return (
    <div className="flex flex-col gap-3">
      <SeletorFiltro
        id={id}
        rotulo="Período das consultas realizadas"
        valor={periodo}
        onChange={(valor) => {
          if (valor === "dia" || valor === "semana" || valor === "mes") {
            setPeriodo(valor);
          }
        }}
        opcoes={opcoes}
      />
      <CartaoIndicador titulo={titulos[periodo]} numero={totais[periodo]} texto="Consultas concluídas" icone={CalendarCheck} />
    </div>
  );
}

export default CartaoConsultasRealizadas;
