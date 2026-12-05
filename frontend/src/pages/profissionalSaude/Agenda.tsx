import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { Link } from "react-router";
import FilterPanel from "@/components/FilterPanel";
import ListItem from "@/components/ListItem";
import PageHeading from "@/components/PageHeading";

// Dados de exemplo das consultas agendadas.
const consultas = [
  { id: 1, paciente: "Monark Igor Power Da Silva", data: "2026-12-25", horario: "19:00" },
  { id: 2, paciente: "Monark Igor Power Da Silva", data: "2026-12-25", horario: "19:00" },
  { id: 3, paciente: "Monark Igor Power Da Silva", data: "2026-12-25", horario: "19:00" },
  { id: 4, paciente: "Monark Igor Power Da Silva", data: "2026-12-25", horario: "19:00" },
  { id: 5, paciente: "Monark Igor Power Da Silva", data: "2026-12-25", horario: "19:00" },
  { id: 6, paciente: "Monark Igor Power Da Silva", data: "2026-12-25", horario: "19:00" },
];

function Agenda() {
  const [mes, setMes] = useState("2026-12");
  const consultasFiltradas = consultas.filter((consulta) =>
    mes ? consulta.data.slice(0, 7) === mes : true,
  );

  return (
    <div>
      <PageHeading icon={CalendarDays} title="Agenda" />
      <div className="mx-5 my-8 md:mx-8">
        <FilterPanel>
          <div className="flex w-full max-w-56 flex-col gap-2 self-end text-left">
            <label htmlFor="filtro-mes" className="text-sm font-semibold text-slate-700">
              Mês da consulta
            </label>
            <input
              id="filtro-mes"
              type="month"
              value={mes}
              onChange={(event) => setMes(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:border-destaque hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque"
            />
          </div>
        </FilterPanel>
        {consultasFiltradas.length > 0 ? (
          <ul aria-label="Consultas agendadas" className="flex flex-col gap-3">
            {consultasFiltradas.map((consulta) => (
              <li key={consulta.id}>
                <Link
                  to={`/profissional-saude/consultas/${consulta.id}`}
                  className="block rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-principal sm:rounded-full"
                >
                  <ListItem
                    nome={consulta.paciente}
                    detalhes={[consulta.horario, `Dia ${consulta.data.slice(8, 10)}`]}
                    imagem={null}
                    compacto
                  />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p role="status" className="rounded-xl bg-white p-5 text-slate-600">
            Nenhuma consulta encontrada para o mês selecionado.
          </p>
        )}
      </div>
    </div>
  );
}

export default Agenda;
