import { useState } from "react";
import { CalendarDays, ChevronRight, Scissors } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router";
import PainelFiltros from "@/components/interface/PainelFiltros";
import ItemLista from "@/components/interface/ItemLista";
import { BotaoSecundario } from "@/components/interface/Botao";
import TituloPagina from "@/components/estrutura/TituloPagina";
import SeletorFiltro from "@/components/interface/SeletorFiltro";
import SituacaoAtendimento from "@/components/interface/SituacaoAtendimento";
function dataDaCirurgia(dias: number) {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${data.getFullYear()}-${mes}-${dia}`;
}

// DADOS DE EXEMPLO 
const salasCirurgicas = [
  {
    numero: 1,
    andar: 1,
    emUso: false,
    cirurgias: [
      { id: 1, paciente: "Ricardo Lima", cirurgiao: "Dr. Augusto Faria", data: dataDaCirurgia(1), horario: "08:00" },
      { id: 2, paciente: "Sofia Almeida", cirurgiao: "Dr. Augusto Faria", data: dataDaCirurgia(2), horario: "14:00" },
    ],
  },
  {
    numero: 2,
    andar: 1,
    emUso: true,
    cirurgias: [
      { id: 3, paciente: "Carla Andrade", cirurgiao: "Dr. Augusto Faria", data: dataDaCirurgia(1), horario: "09:00" },
    ],
  },
  { numero: 3, andar: 2, emUso: false, cirurgias: [] },
];
///////////////////////////////////////


function SalasCirurgicas() {
  const [filtro, setFiltro] = useState("");
  const salasFiltradas = salasCirurgicas.filter((sala) =>
    !filtro || filtro === (sala.emUso ? "emUso" : "disponivel"),
  );

  return (
    <div>
      <TituloPagina icone={Scissors} titulo="Salas Cirúrgicas" />
      <div className="mx-5 my-8 md:mx-8">
        <PainelFiltros>
          <div className="w-full max-w-xs">
            <SeletorFiltro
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
        </PainelFiltros>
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
                  <SituacaoAtendimento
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

export function DetalhesSalaCirurgica() {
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
      <TituloPagina icone={Scissors} titulo={sala ? `Sala Cirúrgica ${sala.numero}` : "Sala cirúrgica não encontrada"} />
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
            <PainelFiltros>
              <div className="flex max-w-full flex-wrap items-center justify-between gap-3">
                <SeletorFiltro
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
                    <BotaoSecundario texto="Limpar filtros" onClick={() => setParametros({}, { replace: true })} />
                  )}
                </div>
              </div>
            </PainelFiltros>
            {cirurgias.length ? (
              <ul className="flex flex-col gap-3">
                {cirurgias.map((cirurgia) => (
                  <li key={cirurgia.id}>
                    <ItemLista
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
