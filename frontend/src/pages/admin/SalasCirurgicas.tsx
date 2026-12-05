import { useState } from "react";
import { ChevronRight, Scissors } from "lucide-react";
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
                className={`flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 border-l-4 bg-white p-4 text-left shadow-sm transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-principal ${
                  sala.emUso ? "border-l-amber-500" : "border-l-emerald-500"
                }`}
              >
                <span className="flex flex-col">
                  <span className="text-lg font-semibold text-slate-800">Sala {sala.numero}</span>
                  <span className="text-sm text-slate-600">{sala.andar}º andar</span>
                </span>
                <span className="flex items-center gap-2">
                  <StatusAtendimento
                    texto={sala.emUso ? "Em uso" : "Disponível"}
                    status={sala.emUso ? "emAndamento" : "concluida"}
                  />
                  <ChevronRight size={18} aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default SalasCirurgicas;
