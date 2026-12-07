import { useState, type FormEvent } from "react";
import { CalendarClock, Check, CheckCircle2, ClipboardList, FileText, Play, Stethoscope, UserRoundX, UserRoundPlus, X } from "lucide-react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import TituloPagina from "@/components/estrutura/TituloPagina";
import CampoInformacao from "@/components/interface/CampoInformacao";
import SituacaoAtendimento, { type TipoSituacaoAtendimento } from "@/components/interface/SituacaoAtendimento";
import { Botao, BotaoPrincipal, BotaoSecundario } from "@/components/interface/Botao";
import { Carregando, MensagemErro } from "@/components/interface/EstadoCarregamento";
import { mensagemDeErro, useApi } from "@/hooks/useApi";
import { consultasService, type Consulta } from "@/services/consultas";
import { profissionaisService } from "@/services/profissionais";
import type { Especialidade, StatusConsulta } from "@/types/api";
import { formatarData, formatarHora, hojeIso } from "@/utils/datas";
import { formatarCpf } from "@/utils/formatos";
import { rotuloEspecialidade, rotuloSituacao } from "@/utils/rotulos";

const campoClasse =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-700 disabled:cursor-default disabled:opacity-100";
const campoEdicao =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-700 outline-none focus:border-principal focus:ring-2 focus:ring-destaque";
const rotulo = "text-sm font-semibold text-slate-700";

const estiloStatus: Record<StatusConsulta, TipoSituacaoAtendimento> = {
  AGENDADA: "agendada", CONFIRMADA: "agendada", EM_ATENDIMENTO: "emAndamento",
  CONCLUIDA: "concluida", CANCELADA: "cancelada", NAO_COMPARECEU: "naoCompareceu",
};

// Regras de transição (mesmas do backend; se não permitir, ele responde 422)
const permite = {
  confirmar: ["AGENDADA"],
  iniciar: ["AGENDADA", "CONFIRMADA"],
  concluir: ["EM_ATENDIMENTO"],
  cancelar: ["AGENDADA", "CONFIRMADA"],
  ausencia: ["AGENDADA", "CONFIRMADA"],
  reagendar: ["AGENDADA", "CONFIRMADA", "CANCELADA", "NAO_COMPARECEU"],
  observacoes: ["EM_ATENDIMENTO", "CONCLUIDA"],
  encaminhar: ["EM_ATENDIMENTO", "CONCLUIDA"],
} satisfies Record<string, StatusConsulta[]>;

const especialidades = Object.entries(rotuloEspecialidade) as [Especialidade, string][];

function FormularioEncaminhamento({ consulta, aoEncaminhar }: { consulta: Consulta; aoEncaminhar: (id: string) => void }) {
  const [especialidade, setEspecialidade] = useState("");
  const [especialistaId, setEspecialistaId] = useState("");
  const [data, setData] = useState("");
  const [horario, setHorario] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const especialistas = useApi(async () => {
    if (!especialidade) return [];
    const esp = especialidade as Especialidade;
    const lista = data && horario
      ? await profissionaisService.disponiveis(data, horario, esp)
      : await profissionaisService.listar({ categoria: "ESPECIALISTA", especialidade: esp });
    return lista.filter((p) => p.categoria === "ESPECIALISTA");
  }, [especialidade, data, horario]);

  const enviar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEnviando(true);
    setErro(null);
    try {
      const nova = await consultasService.encaminhar({ consultaOrigemId: consulta.id, especialistaId, especialidade, data, horario });
      aoEncaminhar(nova.id);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4 rounded-2xl border border-slate-200 p-5">
      <h3 className="text-lg font-semibold text-principal">Encaminhar para especialista</h3>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor="enc-especialidade" className={rotulo}>Especialidade</label>
          <select id="enc-especialidade" value={especialidade} onChange={(e) => { setEspecialidade(e.target.value); setEspecialistaId(""); }} className={`${campoEdicao} appearance-none pr-11`} required>
            <option value="" disabled>Selecione</option>
            {especialidades.map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="enc-especialista" className={rotulo}>Especialista</label>
          <select id="enc-especialista" value={especialistaId} onChange={(e) => setEspecialistaId(e.target.value)} className={`${campoEdicao} appearance-none pr-11`} required disabled={!especialidade}>
            <option value="" disabled>{especialistas.carregando ? "Carregando..." : "Selecione"}</option>
            {(especialistas.dados ?? []).map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="enc-data" className={rotulo}>Data</label>
          <input id="enc-data" type="date" min={hojeIso()} value={data} onChange={(e) => setData(e.target.value)} className={campoEdicao} required />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor="enc-horario" className={rotulo}>Horário</label>
          <input id="enc-horario" type="time" value={horario} onChange={(e) => setHorario(e.target.value)} className={campoEdicao} required />
        </div>
      </div>
      {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
      <div className="flex justify-end">
        <BotaoPrincipal texto={enviando ? "Encaminhando..." : "Encaminhar"} submit disabled={enviando} />
      </div>
    </form>
  );
}

function DetalhesConsulta() {
  const { consultaId = "" } = useParams();
  const [searchParams] = useSearchParams();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const origemHistorico = searchParams.get("origem") === "historico";
  const base = pathname.startsWith("/profissional-saude") ? "/profissional-saude" : "/admin";

  const { dados: consulta, setDados, carregando, erro, status, recarregar } = useApi(
    () => consultasService.buscar(consultaId), [consultaId]);
  const [observacao, setObservacao] = useState<string | null>(null);
  const [reagendando, setReagendando] = useState(false);
  const [novaData, setNovaData] = useState("");
  const [novoHorario, setNovoHorario] = useState("");
  const [encaminhando, setEncaminhando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erroAcao, setErroAcao] = useState<string | null>(null);

  if (carregando && !consulta) return <Carregando />;
  if (erro || !consulta) {
    return (
      <MensagemErro
        mensagem={status === 404 ? "Consulta não encontrada." : erro ?? "Erro inesperado."}
        voltarPara={base === "/admin" ? "/admin/atendimentos" : "/profissional-saude/agenda"}
        aoTentarNovamente={status === 404 ? undefined : recarregar}
      />
    );
  }

  const { paciente } = consulta;
  const st = consulta.statusConsulta;
  const pode = (acao: keyof typeof permite) => !origemHistorico && (permite[acao] as StatusConsulta[]).includes(st);
  const textoObservacao = observacao ?? consulta.observacoes ?? "";

  // Executa uma ação e troca o estado pela consulta devolvida pelo PATCH
  const executar = async (acao: () => Promise<Consulta>) => {
    setEnviando(true);
    setErroAcao(null);
    try {
      const atualizada = await acao();
      setDados(atualizada);
      setObservacao(null);
      setReagendando(false);
    } catch (e) {
      setErroAcao(mensagemDeErro(e));
      recarregar(); // reflete o status real
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div>
      <TituloPagina icone={Stethoscope} titulo="Detalhes da Consulta" />

      <div className="mx-auto flex max-w-4xl flex-col gap-6 p-5 md:p-8">
        {!origemHistorico && (
          <div>
            <BotaoPrincipal texto="Voltar" onClick={() => navigate(-1)} />
          </div>
        )}
        <section className="rounded-2xl bg-white p-6 shadow-sm md:p-8">
          <h2 className="mb-6 text-xl font-semibold text-principal">
            Informações do Paciente
          </h2>
          <dl className="flex flex-col gap-5">
            <div className="grid gap-5 md:grid-cols-2">
              <CampoInformacao rotulo="Nome" valor={paciente.nome} />
              <CampoInformacao rotulo="CPF" valor={formatarCpf(paciente.cpf)} />
            </div>
            <div className="grid gap-5 md:grid-cols-2">
              <CampoInformacao rotulo="Data de Nascimento" valor={formatarData(paciente.dataNascimento)} />
              <CampoInformacao rotulo="Telefone" valor={paciente.telefone} />
            </div>
            <CampoInformacao rotulo="Endereço" valor={paciente.endereco} />
            <CampoInformacao rotulo="E-mail para contato" valor={paciente.email} />
          </dl>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-principal">
              Atendimento e Observações
            </h2>
            <SituacaoAtendimento texto={rotuloSituacao[st] ?? st} status={estiloStatus[st]} />
          </div>
          <div className="flex flex-col gap-5">
            <dl className="grid gap-5 md:grid-cols-2">
              <CampoInformacao rotulo="Data e Horário" valor={`${formatarData(consulta.data)} às ${formatarHora(consulta.horario)}`} />
              <CampoInformacao rotulo="Duração" valor={`${consulta.duracaoMinutos} minutos`} />
              <CampoInformacao rotulo="Profissional" valor={consulta.profissionalSaude.nome} />
              {consulta.modalidade === "CONSULTA_ROTINA" ? (
                <CampoInformacao rotulo="Motivo da Consulta" valor={consulta.motivo} />
              ) : (
                <CampoInformacao rotulo="Especialidade" valor={rotuloEspecialidade[consulta.especialidade]} />
              )}
            </dl>
            {consulta.modalidade === "CONSULTA_ESPECIALIZADA" && consulta.consultaOrigem && (
              <p className="text-sm text-slate-700">
                Encaminhada a partir da{" "}
                <Link to={`${base}/consultas/${consulta.consultaOrigem.id}`} className="font-semibold text-principal underline">
                  consulta de rotina de {formatarData(consulta.consultaOrigem.data)} com {consulta.consultaOrigem.profissionalSaude.nome}
                </Link>.
              </p>
            )}
            <div className="flex flex-col gap-2">
              <label htmlFor="observacoes-consulta" className={rotulo}>
                Observações Médicas
              </label>
              <textarea
                id="observacoes-consulta"
                className={`${campoClasse} min-h-32 resize-y`}
                rows={5}
                placeholder={pode("observacoes")
                  ? "Digite as evoluções clínicas, prescrições ou anotações da consulta..."
                  : "As observações podem ser registradas depois que o atendimento for iniciado."}
                value={textoObservacao}
                onChange={(e) => setObservacao(e.target.value)}
                readOnly={!pode("observacoes")}
              />
            </div>

            {erroAcao && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{erroAcao}</p>}

            {reagendando && (
              <div className="grid gap-4 rounded-2xl border border-slate-200 p-5 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
                <div className="flex flex-col gap-2">
                  <label htmlFor="nova-data" className={rotulo}>Nova data</label>
                  <input id="nova-data" type="date" min={hojeIso()} value={novaData} onChange={(e) => setNovaData(e.target.value)} className={campoEdicao} />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="novo-horario" className={rotulo}>Novo horário</label>
                  <input id="novo-horario" type="time" value={novoHorario} onChange={(e) => setNovoHorario(e.target.value)} className={campoEdicao} />
                </div>
                <div className="flex gap-2">
                  <BotaoSecundario texto="Cancelar" onClick={() => setReagendando(false)} disabled={enviando} />
                  <BotaoPrincipal
                    texto="Confirmar"
                    disabled={enviando || !novaData || !novoHorario}
                    onClick={() => executar(() => consultasService.reagendar(consulta.id, novaData, novoHorario))}
                  />
                </div>
              </div>
            )}

            {encaminhando && consulta.modalidade === "CONSULTA_ROTINA" && (
              <FormularioEncaminhamento consulta={consulta} aoEncaminhar={(id) => {
                setEncaminhando(false);
                navigate(`${base}/consultas/${id}`);
              }} />
            )}

            {origemHistorico ? (
              <div className="flex justify-end border-t border-slate-200 pt-5">
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="rounded-full bg-principal px-6 py-3 font-semibold text-white transition-colors hover:bg-principal-hover"
                >
                  Voltar para o Histórico
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-6 border-t border-slate-200 pt-5">
                {(pode("confirmar") || pode("iniciar") || pode("observacoes") || pode("concluir")
                  || (pode("encaminhar") && consulta.modalidade === "CONSULTA_ROTINA" && !encaminhando)) && (
                  <section aria-labelledby="acoes-atendimento" className="flex flex-col gap-3">
                    <h3 id="acoes-atendimento" className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                      <ClipboardList size={17} aria-hidden="true" className="text-principal" />
                      Atendimento
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {pode("iniciar") && (
                        <BotaoPrincipal compacto icone={Play} texto="Iniciar atendimento" disabled={enviando}
                          onClick={() => executar(() => consultasService.iniciar(consulta.id))} />
                      )}
                      {pode("confirmar") && (
                        <Botao variante="successSoft" compacto icone={Check} texto="Confirmar" disabled={enviando}
                          onClick={() => executar(() => consultasService.confirmar(consulta.id))} />
                      )}
                      {pode("observacoes") && (
                        <Botao variante="neutral" compacto icone={FileText} texto="Salvar Observações"
                          disabled={enviando || !textoObservacao.trim()}
                          onClick={() => executar(() => consultasService.observacoes(consulta.id, textoObservacao))} />
                      )}
                      {pode("encaminhar") && consulta.modalidade === "CONSULTA_ROTINA" && !encaminhando && (
                        <Botao variante="info" compacto icone={UserRoundPlus} texto="Encaminhar" disabled={enviando}
                          onClick={() => setEncaminhando(true)} />
                      )}
                      {pode("concluir") && (
                        <Botao variante="success" compacto icone={CheckCircle2} texto="Concluir Consulta" disabled={enviando}
                          onClick={() => executar(() => consultasService.concluir(consulta.id))} />
                      )}
                    </div>
                  </section>
                )}
                {(pode("cancelar") || pode("ausencia") || (pode("reagendar") && !reagendando)) && (
                  <section aria-labelledby="acoes-agendamento" className="flex flex-col gap-3">
                    <h3 id="acoes-agendamento" className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                      <CalendarClock size={17} aria-hidden="true" className="text-slate-500" />
                      Gerenciar agendamento
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {pode("reagendar") && !reagendando && (
                        <Botao variante="neutral" compacto icone={CalendarClock} texto="Reagendar" disabled={enviando} onClick={() => {
                          setNovaData(consulta.data);
                          setNovoHorario(formatarHora(consulta.horario));
                          setReagendando(true);
                        }} />
                      )}
                      {pode("ausencia") && (
                        <Botao variante="warning" compacto icone={UserRoundX} texto="Registrar ausência" disabled={enviando}
                          onClick={() => executar(() => consultasService.ausencia(consulta.id))} />
                      )}
                      {pode("cancelar") && (
                        <Botao variante="dangerOutline" compacto icone={X} texto="Cancelar Consulta" disabled={enviando}
                          onClick={() => executar(() => consultasService.cancelar(consulta.id))} />
                      )}
                    </div>
                  </section>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}

export default DetalhesConsulta;
