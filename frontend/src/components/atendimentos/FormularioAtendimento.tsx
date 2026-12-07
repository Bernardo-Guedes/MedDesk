import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { BotaoPerigo, BotaoPrincipal } from "@/components/interface/Botao";
import SeletorBusca from "@/components/interface/SeletorBusca";
import SeletorTipoAtendimento, { type TipoFormulario } from "./SeletorTipoAtendimento";
import { mensagemDeErro, useApi } from "@/hooks/useApi";
import { pacientesService } from "@/services/pacientes";
import { profissionaisService } from "@/services/profissionais";
import { consultasService } from "@/services/consultas";
import { emergenciasService } from "@/services/emergencias";
import { procedimentosService } from "@/services/procedimentos";
import { internacoesService } from "@/services/internacoes";
import { salasService } from "@/services/salas";
import { quartosService } from "@/services/quartos";
import type { Categoria, ConsultaRotina, Especialidade, Prioridade, Profissional } from "@/types/api";
import { formatarData, formatarHora, hojeIso } from "@/utils/datas";
import { formatarCpf } from "@/utils/formatos";
import { rotuloEspecialidade, rotuloPrioridade } from "@/utils/rotulos";

const campo = "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-700 outline-none focus:border-principal focus:ring-2 focus:ring-destaque";
const rotulo = "text-sm font-semibold text-slate-700";

const especialidades = Object.entries(rotuloEspecialidade) as [Especialidade, string][];
const prioridades = (Object.entries(rotuloPrioridade) as [Prioridade, string][]).reverse(); // Crítica primeiro

// Profissionais permitidos por tipo (o backend recusa com 422 um profissional incompatível)
const categoriaPorTipo: Partial<Record<TipoFormulario, Categoria>> = {
  rotina: "CLINICO_GERAL",
  especializado: "ESPECIALISTA",
  cirurgia: "CIRURGIAO",
};
const tiposComAgenda: TipoFormulario[] = ["rotina", "especializado", "cirurgia"];

const textoProfissional = (p: Profissional) => `${p.nome} (${p.registroProfissional})`;

async function carregarProfissionais(tipo: TipoFormulario, especialidade: string, data: string, horario: string) {
  const categoria = categoriaPorTipo[tipo];
  const esp = tipo === "especializado" && especialidade ? (especialidade as Especialidade) : undefined;
  if (tipo === "especializado" && !esp) return [];
  // Com data e horário preenchidos, mostra só quem está livre (evita o 409 de agenda)
  const lista = tiposComAgenda.includes(tipo) && data && horario
    ? await profissionaisService.disponiveis(data, formatarHora(horario), esp)
    : await profissionaisService.listar({ categoria, especialidade: esp });
  return lista
    .filter((p) => !categoria || p.categoria === categoria)
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

function FormularioAtendimento() {
  const navigate = useNavigate();
  const [tipo, setTipo] = useState<TipoFormulario>("rotina");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const [pacienteTexto, setPacienteTexto] = useState("");
  const [profissionalTexto, setProfissionalTexto] = useState("");
  const [data, setData] = useState("");
  const [horario, setHorario] = useState("");
  const [motivo, setMotivo] = useState("");
  const [especialidade, setEspecialidade] = useState("");
  const [consultaOrigemId, setConsultaOrigemId] = useState("");
  const [prioridade, setPrioridade] = useState("");
  const [duracao, setDuracao] = useState("60");
  const [numeroSala, setNumeroSala] = useState("");
  const [descricao, setDescricao] = useState("");
  const [tipoCirurgia, setTipoCirurgia] = useState("");
  const [numeroQuarto, setNumeroQuarto] = useState("");
  const [dataPrevistaAlta, setDataPrevistaAlta] = useState("");
  const [observacoes, setObservacoes] = useState("");

  const pacientes = useApi(() => pacientesService.listar(), []);
  const paciente = (pacientes.dados ?? []).find((p) => `${p.nome} (${formatarCpf(p.cpf)})` === pacienteTexto);
  const pacienteId = paciente?.id ?? "";

  const profissionais = useApi(
    () => carregarProfissionais(tipo, especialidade, data, horario),
    [tipo, especialidade, data, horario],
  );
  const profissional = (profissionais.dados ?? []).find((p) => textoProfissional(p) === profissionalTexto);

  // Especializado: consultas de rotina do paciente em atendimento ou concluídas
  const consultasOrigem = useApi(async () => {
    if (tipo !== "especializado" || !pacienteId) return [];
    const lista = await pacientesService.atendimentos(pacienteId, "CONSULTA_ROTINA") as ConsultaRotina[];
    return lista
      .filter((c) => c.statusConsulta === "EM_ATENDIMENTO" || c.statusConsulta === "CONCLUIDA")
      .sort((a, b) => (b.data + b.horario).localeCompare(a.data + a.horario));
  }, [tipo, pacienteId]);

  // Cirurgia: salas livres para data, horário e duração escolhidos
  const duracaoMinutos = Number(duracao);
  const salas = useApi(async () => {
    if (tipo !== "cirurgia" || !data || !horario || !(duracaoMinutos > 0)) return [];
    return salasService.disponiveis(data, formatarHora(horario), duracaoMinutos);
  }, [tipo, data, horario, duracaoMinutos]);

  // Internação: quartos com vaga
  const quartos = useApi(async () => (tipo === "internacao" ? quartosService.listar("DISPONIVEL") : []), [tipo]);

  const enviar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErro(null);
    if (!pacienteId) {
      setErro("Selecione um paciente da lista.");
      return;
    }
    if (!profissional) {
      setErro("Selecione um profissional da lista.");
      return;
    }
    setEnviando(true);
    try {
      switch (tipo) {
        case "rotina":
          await consultasService.agendarRotina({ pacienteId, profissionalId: profissional.id, data, horario, motivo });
          break;
        case "especializado":
          await consultasService.encaminhar({ consultaOrigemId, especialistaId: profissional.id, especialidade, data, horario });
          break;
        case "emergencia":
          await emergenciasService.criar({ pacienteId, profissionalId: profissional.id, prioridade: prioridade as Prioridade });
          break;
        case "cirurgia":
          await procedimentosService.criar({
            pacienteId, cirurgiaoId: profissional.id, numeroSalaCirurgica: Number(numeroSala),
            data, horario, duracaoPrevistaMinutos: duracaoMinutos, descricao, tipo: tipoCirurgia,
          });
          break;
        case "internacao":
          await internacoesService.criar({
            pacienteId, profissionalId: profissional.id, numeroQuarto: Number(numeroQuarto),
            dataPrevistaAlta, observacoes: observacoes.trim() || undefined,
          });
          break;
      }
      navigate("/admin/atendimentos");
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  };

  const listaProfissionais = profissionais.dados ?? [];
  const avisoProfissionais = tipo === "especializado" && !especialidade
    ? "Selecione a especialidade para ver os especialistas."
    : profissionais.carregando
      ? "Carregando profissionais..."
      : profissionais.erro
        ? profissionais.erro
        : listaProfissionais.length === 0
          ? "Nenhum profissional compatível disponível para os dados informados."
          : tiposComAgenda.includes(tipo) && data && horario
            ? "Mostrando apenas profissionais livres na data e horário escolhidos."
            : "";
  const opcoesPacientes = (pacientes.dados ?? []).map((p) => `${p.nome} (${formatarCpf(p.cpf)})`);

  return (
    <div className="mx-auto mt-8 max-w-3xl rounded-2xl bg-white p-5 shadow-sm md:p-8">
      <form className="flex flex-col gap-5" onSubmit={enviar}>
        <SeletorTipoAtendimento
          modo="formulario"
          valor={tipo}
          onChange={(valor) => {
            setTipo(valor);
            setProfissionalTexto("");
            setErro(null);
          }}
        />

        <SeletorBusca
            id="paciente-atendimento"
            rotulo="Paciente"
            valor={pacienteTexto}
            onChange={(valor) => {
              setPacienteTexto(valor);
              setConsultaOrigemId("");
            }}
            opcoes={opcoesPacientes}
            placeholder={pacientes.carregando ? "Carregando pacientes..." : "Digite para pesquisar ou selecione o paciente..."}
            mensagemVazia={pacientes.carregando ? "Carregando pacientes..." : "Nenhum paciente encontrado."}
            carregando={pacientes.carregando}
            required
            disabled={pacientes.carregando}
          />
        {pacientes.erro && <p role="alert" className="text-sm text-red-700">{pacientes.erro}</p>}

        {tipo === "especializado" && (
          <>
            <div className="flex flex-col gap-2">
              <label htmlFor="consulta-origem" className={rotulo}>Consulta de origem</label>
              <select
                id="consulta-origem"
                value={consultaOrigemId}
                onChange={(e) => setConsultaOrigemId(e.target.value)}
                className={`${campo} appearance-none pr-11`}
                required
                disabled={!pacienteId}
              >
                <option value="" disabled>
                  {pacienteId ? "Selecione a consulta de rotina que originou o encaminhamento" : "Selecione primeiro o paciente"}
                </option>
                {(consultasOrigem.dados ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {formatarData(c.data)} às {formatarHora(c.horario)} · {c.profissionalSaude.nome}
                  </option>
                ))}
              </select>
              {pacienteId && !consultasOrigem.carregando && (consultasOrigem.dados ?? []).length === 0 && (
                <p role="status" className="text-sm text-amber-700">
                  O paciente precisa de uma consulta de rotina em atendimento ou concluída para ser encaminhado.
                </p>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="especialidade-atendimento" className={rotulo}>Especialidade</label>
              <select
                id="especialidade-atendimento"
                value={especialidade}
                onChange={(e) => {
                  setEspecialidade(e.target.value);
                  setProfissionalTexto("");
                }}
                className={`${campo} appearance-none pr-11`}
                required
              >
                <option value="" disabled>Selecione a especialidade</option>
                {especialidades.map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
              </select>
            </div>
          </>
        )}

        {tipo !== "emergencia" && tipo !== "internacao" && (
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <label htmlFor="data-atendimento" className={rotulo}>Data</label>
              <input id="data-atendimento" type="date" min={hojeIso()} value={data} onChange={(e) => setData(e.target.value)} className={campo} required />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="horario-atendimento" className={rotulo}>Horário</label>
              <input id="horario-atendimento" type="time" value={horario} onChange={(e) => setHorario(e.target.value)} className={campo} required />
            </div>
          </div>
        )}

        <SeletorBusca
            id="profissional-atendimento"
            rotulo={tipo === "cirurgia" ? "Cirurgião Responsável" : tipo === "especializado" ? "Especialista" : "Profissional Responsável"}
            valor={profissionalTexto}
            onChange={setProfissionalTexto}
            opcoes={listaProfissionais.map(textoProfissional)}
            placeholder={profissionais.carregando ? "Carregando profissionais..." : "Digite para pesquisar o profissional..."}
            mensagemVazia={profissionais.carregando ? "Carregando profissionais..." : "Nenhum profissional encontrado."}
            carregando={profissionais.carregando}
            required
          />
        {avisoProfissionais && <p className="text-sm text-slate-600">{avisoProfissionais}</p>}

        {tipo === "rotina" && (
          <div className="flex flex-col gap-2">
            <label htmlFor="motivo-atendimento" className={rotulo}>Motivo do Atendimento</label>
            <input id="motivo-atendimento" type="text" value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ex: avaliação de rotina, dor de cabeça, retorno de exames..." className={campo} required />
          </div>
        )}

        {tipo === "emergencia" && (
          <div className="flex flex-col gap-2">
            <label htmlFor="prioridade-emergencia" className={rotulo}>Prioridade</label>
            <select id="prioridade-emergencia" value={prioridade} onChange={(e) => setPrioridade(e.target.value)} className={`${campo} appearance-none pr-11`} required>
              <option value="" disabled>Selecione a prioridade</option>
              {prioridades.map(([valor, texto]) => <option key={valor} value={valor}>{texto}</option>)}
            </select>
            <p className="text-sm text-slate-600">A emergência é registrada com a data e o horário atuais.</p>
          </div>
        )}

        {tipo === "cirurgia" && (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label htmlFor="duracao-cirurgia" className={rotulo}>Duração prevista (minutos)</label>
                <input id="duracao-cirurgia" type="number" min="1" value={duracao} onChange={(e) => setDuracao(e.target.value)} className={campo} required />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="sala-cirurgia" className={rotulo}>Sala cirúrgica</label>
                <select id="sala-cirurgia" value={numeroSala} onChange={(e) => setNumeroSala(e.target.value)} className={`${campo} appearance-none pr-11`} required disabled={!data || !horario}>
                  <option value="" disabled>
                    {!data || !horario ? "Informe data e horário primeiro" : salas.carregando ? "Carregando salas..." : "Selecione uma sala livre"}
                  </option>
                  {(salas.dados ?? []).map((s) => (
                    <option key={s.numero} value={s.numero}>Sala {s.numero} · {s.andar === 0 ? "Térreo" : `${s.andar}º andar`}</option>
                  ))}
                </select>
                {salas.erro && <p role="alert" className="text-sm text-red-700">{salas.erro}</p>}
                {data && horario && !salas.carregando && !salas.erro && (salas.dados ?? []).length === 0 && (
                  <p role="status" className="text-sm text-amber-700">Nenhuma sala livre nesse horário.</p>
                )}
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label htmlFor="descricao-cirurgia" className={rotulo}>Descrição</label>
                <input id="descricao-cirurgia" type="text" value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Ex: Colecistectomia videolaparoscópica" className={campo} required />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="tipo-cirurgia" className={rotulo}>Tipo</label>
                <input id="tipo-cirurgia" type="text" list="tipos-cirurgia" value={tipoCirurgia} onChange={(e) => setTipoCirurgia(e.target.value)} placeholder="Ex: Eletiva, Urgência" className={campo} required />
                <datalist id="tipos-cirurgia">
                  <option value="Eletiva" />
                  <option value="Urgência" />
                </datalist>
              </div>
            </div>
          </>
        )}

        {tipo === "internacao" && (
          <>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label htmlFor="quarto-atendimento" className={rotulo}>Quarto</label>
                <select id="quarto-atendimento" value={numeroQuarto} onChange={(e) => setNumeroQuarto(e.target.value)} className={`${campo} appearance-none pr-11`} required>
                  <option value="" disabled>{quartos.carregando ? "Carregando quartos..." : "Selecione o quarto disponível"}</option>
                  {(quartos.dados ?? []).map((q) => {
                    const vagas = q.capacidadeMaximaPacientes - q.pacientes.length;
                    return (
                      <option key={q.numeroIdentificacao} value={q.numeroIdentificacao}>
                        Quarto {q.numeroIdentificacao} · {vagas} {vagas === 1 ? "vaga" : "vagas"}
                      </option>
                    );
                  })}
                </select>
                {quartos.erro && <p role="alert" className="text-sm text-red-700">{quartos.erro}</p>}
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="data-entrada" className={rotulo}>Data de Entrada</label>
                <input id="data-entrada" type="date" value={hojeIso()} className={campo} readOnly aria-readonly="true" />
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="data-alta" className={rotulo}>Data prevista de alta</label>
              <input id="data-alta" type="date" min={hojeIso()} value={dataPrevistaAlta} onChange={(e) => setDataPrevistaAlta(e.target.value)} className={campo} required />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="observacoes-internacao" className={rotulo}>Observações (opcional)</label>
              <textarea id="observacoes-internacao" rows={3} value={observacoes} onChange={(e) => setObservacoes(e.target.value)} className={`${campo} resize-y`} placeholder="Informações relevantes sobre a internação, restrições ou cuidados especiais..." />
            </div>
          </>
        )}

        {erro && <p role="alert" className="text-sm text-red-700">{erro}</p>}
        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">
          <BotaoPerigo texto="Cancelar" onClick={() => navigate("/admin")} disabled={enviando} />
          <BotaoPrincipal texto={enviando ? "Criando..." : "Criar atendimento"} submit disabled={enviando} />
        </div>
      </form>
    </div>
  );
}

export default FormularioAtendimento;
