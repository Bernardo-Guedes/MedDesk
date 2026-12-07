import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { Link } from "react-router";
import PainelFiltros from "@/components/interface/PainelFiltros";
import ItemLista from "@/components/interface/ItemLista";
import TituloPagina from "@/components/estrutura/TituloPagina";
import CampoBusca from "@/components/interface/CampoBusca";
import SituacaoAtendimento from "@/components/interface/SituacaoAtendimento";
import { Carregando, MensagemErro } from "@/components/interface/EstadoCarregamento";
import { useProfissionalAtual } from "@/admin/pages/ProfissionalAtual";
import { useApi } from "@/hooks/useApi";
import { consultasService } from "@/services/consultas";
import { formatarData, formatarHora, hojeIso } from "@/utils/datas";
import { rotuloSituacao, tipoPorModalidade } from "@/utils/rotulos";

function normalizarBusca(texto: string) {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function Agenda() {
  const { id } = useProfissionalAtual();
  const [mes, setMes] = useState(() => hojeIso().slice(0, 7));
  const [busca, setBusca] = useState("");
  const { dados, carregando, erro, recarregar } = useApi(
    () => consultasService.listar(undefined, id ?? undefined), [id]);
  const nomeBuscado = normalizarBusca(busca.trim());
  const consultasFiltradas = (dados ?? [])
    .filter((consulta) =>
      (!mes || consulta.data.startsWith(mes)) &&
      normalizarBusca(consulta.paciente.nome).includes(nomeBuscado),
    )
    .sort((a, b) => (a.data + a.horario).localeCompare(b.data + b.horario));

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
        {carregando ? (
          <Carregando />
        ) : erro ? (
          <MensagemErro mensagem={erro} aoTentarNovamente={recarregar} />
        ) : consultasFiltradas.length > 0 ? (
          <ul aria-label="Consultas agendadas" className="flex flex-col gap-3">
            {consultasFiltradas.map((consulta) => (
              <li key={consulta.id}>
                <Link
                  to={`/profissional-saude/consultas/${consulta.id}`}
                  className="block rounded-3xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-principal sm:rounded-full"
                >
                  <ItemLista
                    nome={consulta.paciente.nome}
                    cargo={tipoPorModalidade[consulta.modalidade]}
                    destaque={<SituacaoAtendimento texto={rotuloSituacao[consulta.situacao] ?? consulta.situacao} />}
                    detalhes={[`${formatarData(consulta.data)} às ${formatarHora(consulta.horario)}`]}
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
