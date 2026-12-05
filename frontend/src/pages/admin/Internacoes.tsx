import { useState } from "react";
import { BedDouble, DoorOpen, UsersRound } from "lucide-react";
import { CardQuarto } from "@/components/CardQuarto";
import CardStat from "@/components/CardStat";
import FilterPanel from "@/components/FilterPanel";
import PageHeading from "@/components/PageHeading";
import SelectFiltro from "@/components/ui/SelectFiltro";

// Dados de exemplo dos quartos.
const quartos = [
  { numero: 101, andar: 1, leitosOcupados: 2, leitosExistentes: 2 },
  { numero: 102, andar: 1, leitosOcupados: 0, leitosExistentes: 2 },
  { numero: 201, andar: 2, leitosOcupados: 1, leitosExistentes: 1 },
  { numero: 202, andar: 2, leitosOcupados: 0, leitosExistentes: 1 },
  { numero: 301, andar: 3, leitosOcupados: 1, leitosExistentes: 1 },
  { numero: 302, andar: 3, leitosOcupados: 0, leitosExistentes: 1 },
];

function Internacoes() {
  const [status, setStatus] = useState("");
  const quartosFiltrados = quartos.filter((quarto) =>
    !status || status === (quarto.leitosOcupados > 0 ? "Ocupado" : "Disponível"),
  );

  return (
    <div>
      <PageHeading icon={BedDouble} title="Quartos" />
      <div className="mx-5 my-8 md:mx-8">
        <div className="-mx-2 mb-5 overflow-x-auto px-2 pb-3">
          <div className="grid grid-cols-[repeat(3,minmax(10rem,1fr))] gap-3">
            <CardStat titulo="Número de quartos" numero="24" icone={BedDouble} compacto />
            <CardStat titulo="Quartos disponíveis" numero="6" icone={DoorOpen} variante="disponivel" compacto />
            <CardStat titulo="Pacientes internados" numero="18" icone={UsersRound} compacto />
          </div>
        </div>
        <section aria-labelledby="ocupacao-quartos">
          <FilterPanel>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 id="ocupacao-quartos" className="text-xl font-semibold text-principal">Ocupação dos quartos</h2>
              <SelectFiltro
                id="filtro-status-quarto"
                rotulo="Situação do quarto"
                valor={status}
                onChange={setStatus}
                opcoes={[
                  { valor: "", texto: "Todos os quartos" },
                  { valor: "Disponível", texto: "Disponíveis" },
                  { valor: "Ocupado", texto: "Ocupados" },
                ]}
              />
            </div>
          </FilterPanel>
          {quartosFiltrados.length ? (
            <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {quartosFiltrados.map((quarto) => (
                <li key={quarto.numero}><CardQuarto {...quarto} /></li>
              ))}
            </ul>
          ) : (
            <p role="status" className="rounded-xl bg-white p-5 text-slate-600">
              Nenhum quarto encontrado para a situação selecionada.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}

export default Internacoes;
