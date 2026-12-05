import { useState } from "react";
import { CalendarDays, ChevronRight, Scissors } from "lucide-react";
import { Link } from "react-router";
import FilterPanel from "@/components/FilterPanel";
import PageHeading from "@/components/PageHeading";
import SelectFiltro from "@/components/ui/SelectFiltro";
import StatusAtendimento from "@/components/ui/StatusAtendimento";
import { salasCirurgicas } from "./salasCirurgicasDados";

function SalasCirurgicas() {
  const [filtro, setFiltro] = useState("");
  const salasFiltradas = salasCirurgicas.filter((sala) =>
    !filtro || filtro === (sala.emUso ? "emUso" : "disponivel"),
  );

  return (
    <div>
      <PageHeading icon={Scissors} title="Salas Cirúrgicas" />
      <div className="mx-5 my-8 md:mx-8">
        <FilterPanel>
          <div className="w-full max-w-xs">
            <SelectFiltro
              id="filtro-sala-cirurgica"
              rotulo="Situação da sala"
              valor={filtro}
              onChange={setFiltro}
              opcoes={[
                { valor: "", texto: "Todas as salas" },
                { valor: "disponivel", texto: "Disponíveis" },
                { valor: "emUso", texto: "Em uso" },
              ]}
            />
          </div>
        </FilterPanel>
        <ul aria-label="Salas cirúrgicas" className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {salasFiltradas.map((sala) => (
            <li key={sala.numero}>
              <Link
                to={`/admin/salas-cirurgicas/${sala.numero}`}
                className="flex h-full flex-col gap-4 rounded-2xl bg-white p-5 shadow-md shadow-slate-900/10 transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-principal"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-principal">
                      <Scissors size={22} aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-lg font-semibold text-slate-800">Sala {sala.numero}</h2>
                      <p className="text-sm text-slate-600">{sala.andar}º andar</p>
                    </div>
                  </div>
                  <StatusAtendimento
                    texto={sala.emUso ? "Em uso" : "Disponível"}
                    status={sala.emUso ? "emAndamento" : "concluida"}
                  />
                </div>
                <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3 text-sm font-medium text-slate-700">
                  <span className="flex items-center gap-2">
                    <CalendarDays size={18} aria-hidden="true" className="shrink-0 text-principal" />
                    {sala.cirurgias.length === 1 ? "1 cirurgia agendada" : `${sala.cirurgias.length} cirurgias agendadas`}
                  </span>
                  <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-slate-500" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default SalasCirurgicas;
