import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { Link } from "react-router";
import PainelFiltros from "@/components/interface/PainelFiltros";
import ItemLista from "@/components/interface/ItemLista";
import TituloPagina from "@/components/estrutura/TituloPagina";
import CampoBusca from "@/components/interface/CampoBusca";

function normalizarBusca(texto: string) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

// DADOS DE EXEMPLO
const mesInicialExemplo = "2026-12";
const consultas = [
  { id: 1, paciente: "Monark Igor Power Da Silva", tipo: "Rotina", data: "2026-12-25", horario: "19:00" },
  { id: 2, paciente: "Monark Igor Power Da Silva", tipo: "Especializado", data: "2026-12-25", horario: "19:00" },
  { id: 3, paciente: "Monark Igor Power Da Silva", tipo: "Rotina", data: "2026-12-25", horario: "19:00" },
  { id: 4, paciente: "Monark Igor Power Da Silva", tipo: "Especializado", data: "2026-12-25", horario: "19:00" },
  { id: 5, paciente: "Monark Igor Power Da Silva", tipo: "Rotina", data: "2026-12-25", horario: "19:00" },
  { id: 6, paciente: "Monark Igor Power Da Silva", tipo: "Especializado", data: "2026-12-25", horario: "19:00" },
];
///////////////////////////////////////

function Agenda() {
  const [mes, setMes] = useState(mesInicialExemplo);
  const [busca, setBusca] = useState("");
  const nomeBuscado = normalizarBusca(busca.trim());
  const consultasFiltradas = consultas.filter((consulta) =>
    (!mes || consulta.data.startsWith(mes)) &&
    normalizarBusca(consulta.paciente).includes(nomeBuscado),
  );

  return (
    <div>
      <TituloPagina icone={CalendarDays} titulo="Agenda" />
      <div className="mx-5 my-8 md:mx-8">
        <PainelFiltros>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <CampoBusca
              value={busca}
              onChange={setBusca}
              placeholder="Pesquisar paciente por nome"
              className="w-full max-w-84"
            />
            <div className="ml-auto flex items-center gap-2">
              <label htmlFor="filtro-mes" className="shrink-0 text-sm font-semibold text-slate-700">
                Filtrar por data
              </label>
              <input
                id="filtro-mes"
                type="month"
                value={mes}
                onChange={(event) => setMes(event.target.value)}
                className="w-56 min-w-0 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 transition-colors hover:border-destaque hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque"
              />
            </div>
          </div>
        </PainelFiltros>
        {consultasFiltradas.length > 0 ? (
          <ul aria-label="Consultas agendadas" className="flex flex-col gap-3">
            {consultasFiltradas.map((consulta) => (
              <li key={consulta.id}>
                <Link
                  to={`/profissional-saude/consultas/${consulta.id}`}
                  className="block rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-principal sm:rounded-full"
                >
                  <ItemLista
                    nome={consulta.paciente}
                    cargo={consulta.tipo}
                    detalhes={[`${consulta.data.split("-").reverse().join("/")} às ${consulta.horario}`]}
                    imagem={null}
                    compacto
                  />
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p role="status" className="rounded-xl bg-white p-5 text-slate-600">
            Nenhuma consulta encontrada para os filtros selecionados.
          </p>
        )}
      </div>
    </div>
  );
}

export default Agenda;
