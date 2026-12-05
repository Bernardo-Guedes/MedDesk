import { Scissors } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router";
import FilterPanel from "@/components/FilterPanel";
import ListItem from "@/components/ListItem";
import PageHeading from "@/components/PageHeading";
import { SecondaryButton } from "@/components/ui/button";
import SelectFiltro from "@/components/ui/SelectFiltro";
import { salasCirurgicas } from "./salasCirurgicasDados";

function DetalhesSalaCirurgica() {
  const { numeroSala } = useParams();
  const [parametros, setParametros] = useSearchParams();
  const data = parametros.get("data") ?? "";
  const cirurgiao = parametros.get("cirurgiao") ?? "";
  const sala = salasCirurgicas.find(({ numero }) => String(numero) === numeroSala);
  const cirurgioes = [...new Set(sala?.cirurgias.map((cirurgia) => cirurgia.cirurgiao))]
    .sort((a, b) => a.localeCompare(b, "pt-BR"));
  const cirurgias = sala?.cirurgias.filter((cirurgia) =>
    (!data || cirurgia.data === data) && (!cirurgiao || cirurgia.cirurgiao === cirurgiao),
  ) ?? [];

  const atualizarFiltro = (chave: "data" | "cirurgiao", valor: string) => {
    const novosParametros = new URLSearchParams(parametros);
    if (valor) novosParametros.set(chave, valor);
    else novosParametros.delete(chave);
    setParametros(novosParametros, { replace: true });
  };

  return (
    <div>
      <PageHeading icon={Scissors} title={sala ? `Sala Cirúrgica ${sala.numero}` : "Sala cirúrgica não encontrada"} />
      <div className="mx-5 my-8 md:mx-8">
        <Link
          to="/admin/salas-cirurgicas"
          className="mb-6 inline-block rounded-full bg-principal px-4 py-2 font-semibold text-white hover:bg-principal-hover"
        >
          Voltar às salas
        </Link>
        {sala && (
          <section aria-labelledby="cirurgias-agendadas">
            <h2 id="cirurgias-agendadas" className="mb-4 text-xl font-semibold text-principal">
              Cirurgias agendadas
            </h2>
            <FilterPanel>
              <div className="flex max-w-full flex-wrap items-center justify-between gap-3">
                <SelectFiltro
                  id="cirurgiao-da-sala"
                  rotulo="Cirurgião"
                  rotuloLateral
                  valor={cirurgiao}
                  onChange={(valor) => atualizarFiltro("cirurgiao", valor)}
                  opcoes={[
                    { valor: "", texto: "Todos os cirurgiões" },
                    ...cirurgioes.map((nome) => ({ valor: nome, texto: nome })),
                  ]}
                />
                <div className="ml-auto flex max-w-full flex-wrap items-center justify-end gap-3">
                  <label htmlFor="data-cirurgia" className="text-sm font-semibold text-slate-700">
                    Filtrar por data
                  </label>
                  <input
                    id="data-cirurgia"
                    type="date"
                    value={data}
                    onChange={(event) => atualizarFiltro("data", event.target.value)}
                    className="max-w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque"
                  />
                  {(data || cirurgiao) && (
                    <SecondaryButton texto="Limpar filtros" onClick={() => setParametros({}, { replace: true })} />
                  )}
                </div>
              </div>
            </FilterPanel>
            {cirurgias.length ? (
              <ul className="flex flex-col gap-3">
                {cirurgias.map((cirurgia) => (
                  <li key={cirurgia.id}>
                    <ListItem
                      nome={cirurgia.paciente}
                      cargo={cirurgia.cirurgiao}
                      detalhes={[`${cirurgia.data.split("-").reverse().join("/")} às ${cirurgia.horario}`]}
                      imagem={null}
                      compacto
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <p role="status" className="rounded-xl bg-white p-5 text-slate-600">
                {data || cirurgiao ? "Nenhuma cirurgia agendada para os filtros selecionados." : "Nenhuma cirurgia agendada para esta sala."}
              </p>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export default DetalhesSalaCirurgica;
