import { useState } from "react";
import { CalendarDays, ChevronRight, Scissors } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router";
import PainelFiltros from "@/components/interface/PainelFiltros";
import ItemLista from "@/components/interface/ItemLista";
import { BotaoSecundario } from "@/components/interface/Botao";
import TituloPagina from "@/components/estrutura/TituloPagina";
import SeletorFiltro from "@/components/interface/SeletorFiltro";
import SituacaoAtendimento, { type TipoSituacaoAtendimento } from "@/components/interface/SituacaoAtendimento";
import { Carregando, MensagemErro } from "@/components/interface/EstadoCarregamento";
import { useApi } from "@/hooks/useApi";
import { salasService } from "@/services/salas";
import { procedimentosService } from "@/services/procedimentos";
import { profissionaisService } from "@/services/profissionais";
import { formatarData, formatarHora } from "@/utils/datas";
import { rotuloSituacao } from "@/utils/rotulos";

const estiloSituacao: Record<string, TipoSituacaoAtendimento> = {
  AGENDADO: "agendada", EM_ANDAMENTO: "emAndamento", CONCLUIDO: "concluida", CANCELADO: "cancelada",
};

async function carregarSalas() {
  const [salas, emAndamento, agendados] = await Promise.all([
    salasService.listar(),
    procedimentosService.listar("EM_ANDAMENTO"),
    procedimentosService.listar("AGENDADO"),
  ]);
  const emUso = new Set(emAndamento.map((p) => p.salaCirurgica.numero));
  return [...salas]
    .sort((a, b) => a.numero - b.numero)
    .map((sala) => ({
      ...sala,
      emUso: emUso.has(sala.numero),
      agendadas: agendados.filter((p) => p.salaCirurgica.numero === sala.numero).length,
    }));
}

function SalasCirurgicas() {
  const [filtro, setFiltro] = useState("");
  const { dados: salas, carregando, erro, recarregar } = useApi(carregarSalas, []);
  const salasFiltradas = (salas ?? []).filter((sala) =>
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
        {carregando ? (
          <Carregando />
        ) : erro ? (
          <MensagemErro mensagem={erro} aoTentarNovamente={recarregar} />
        ) : salasFiltradas.length === 0 ? (
          <p role="status" className="rounded-xl bg-white p-5 text-slate-600">Nenhuma sala encontrada.</p>
        ) : (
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
                        <p className="text-sm text-slate-600">{sala.andar === 0 ? "Térreo" : `${sala.andar}º andar`}</p>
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
                      {sala.agendadas === 1 ? "1 cirurgia agendada" : `${sala.agendadas} cirurgias agendadas`}
                    </span>
                    <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-slate-500" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default SalasCirurgicas;

export function DetalhesSalaCirurgica() {
  const { numeroSala } = useParams();
  const numero = Number(numeroSala);
  const [parametros, setParametros] = useSearchParams();
  const data = parametros.get("data") ?? "";
  const cirurgiao = parametros.get("cirurgiao") ?? "";

  const sala = useApi(() => salasService.buscar(numero), [numero]);
  const cirurgioes = useApi(() => profissionaisService.listar({ categoria: "CIRURGIAO" }), []);
  const procedimentos = useApi(() => procedimentosService.listar(undefined, cirurgiao || undefined), [cirurgiao]);

  const cirurgias = (procedimentos.dados ?? [])
    .filter((p) => p.salaCirurgica.numero === numero && (!data || p.data === data))
    .sort((a, b) => (a.data + a.horario).localeCompare(b.data + b.horario));

  const atualizarFiltro = (chave: "data" | "cirurgiao", valor: string) => {
    const novosParametros = new URLSearchParams(parametros);
    if (valor) novosParametros.set(chave, valor);
    else novosParametros.delete(chave);
    setParametros(novosParametros, { replace: true });
  };

  const titulo = sala.dados
    ? `Sala Cirúrgica ${sala.dados.numero}`
    : sala.carregando ? "Sala Cirúrgica" : "Sala cirúrgica não encontrada";

  return (
    <div>
      <TituloPagina icone={Scissors} titulo={titulo} />
      <div className="mx-5 my-8 md:mx-8">
        <Link
          to="/admin/salas-cirurgicas"
          className="mb-6 inline-block rounded-full bg-principal px-4 py-2 font-semibold text-white hover:bg-principal-hover"
        >
          Voltar às salas
        </Link>
        {sala.carregando ? (
          <Carregando />
        ) : sala.erro ? (
          <MensagemErro
            mensagem={sala.status === 404 ? "Sala cirúrgica não encontrada." : sala.erro}
            aoTentarNovamente={sala.status === 404 ? undefined : sala.recarregar}
          />
        ) : (
          <section aria-labelledby="cirurgias-agendadas">
            <h2 id="cirurgias-agendadas" className="mb-4 text-xl font-semibold text-principal">
              Cirurgias da sala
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
                    ...(cirurgioes.dados ?? []).map((c) => ({ valor: c.id, texto: c.nome })),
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
            {procedimentos.carregando ? (
              <Carregando />
            ) : procedimentos.erro ? (
              <MensagemErro mensagem={procedimentos.erro} aoTentarNovamente={procedimentos.recarregar} />
            ) : cirurgias.length ? (
              <ul className="flex flex-col gap-3">
                {cirurgias.map((cirurgia) => (
                  <li key={cirurgia.id}>
                    <ItemLista
                      nome={cirurgia.paciente.nome}
                      cargo={`${cirurgia.descricao} (${cirurgia.tipo}) - ${cirurgia.profissionalSaude.nome}`}
                      destaque={
                        <SituacaoAtendimento
                          texto={rotuloSituacao[cirurgia.situacao] ?? cirurgia.situacao}
                          status={estiloSituacao[cirurgia.situacao] ?? "neutro"}
                        />
                      }
                      detalhes={[
                        `${formatarData(cirurgia.data)} às ${formatarHora(cirurgia.horario)}`,
                        `${cirurgia.duracaoPrevistaMinutos ?? cirurgia.duracaoMinutos} min`,
                      ]}
                      imagem={null}
                      compacto
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <p role="status" className="rounded-xl bg-white p-5 text-slate-600">
                {data || cirurgiao ? "Nenhuma cirurgia para os filtros selecionados." : "Nenhuma cirurgia registrada para esta sala."}
              </p>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
