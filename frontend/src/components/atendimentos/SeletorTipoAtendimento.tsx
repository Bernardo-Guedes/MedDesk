import SeletorOpcoes from "@/components/interface/SeletorOpcoes";

const tiposAtendimento = [
  { valor: "rotina", texto: "Rotina", estiloSelecionado: "bg-blue-100 text-blue-900 ring-2 ring-inset ring-blue-600", estiloNaoSelecionado: "text-blue-800 hover:bg-blue-50" },
  { valor: "especializado", texto: "Especializado", estiloSelecionado: "bg-violet-100 text-violet-900 ring-2 ring-inset ring-violet-600", estiloNaoSelecionado: "text-violet-800 hover:bg-violet-50" },
  { valor: "emergencia", texto: "Emergência", estiloSelecionado: "bg-red-100 text-red-900 ring-2 ring-inset ring-red-600", estiloNaoSelecionado: "text-red-800 hover:bg-red-50" },
  { valor: "cirurgia", texto: "Cirurgia", estiloSelecionado: "bg-amber-100 text-amber-900 ring-2 ring-inset ring-amber-600", estiloNaoSelecionado: "text-amber-800 hover:bg-amber-50" },
  { valor: "internacao", texto: "Internação", estiloSelecionado: "bg-emerald-100 text-emerald-900 ring-2 ring-inset ring-emerald-600", estiloNaoSelecionado: "text-emerald-800 hover:bg-emerald-50" },
] as const;

export type TipoFormulario = (typeof tiposAtendimento)[number]["valor"];
export type TipoFiltro = (typeof tiposAtendimento)[number]["texto"];

const opcoesFiltro = tiposAtendimento.map((opcao) => ({ ...opcao, valor: opcao.texto }));

type SeletorTipoAtendimentoProps =
  | { modo: "formulario"; valor: TipoFormulario; onChange: (valor: TipoFormulario) => void }
  | { modo: "filtro"; valor: TipoFiltro; onChange: (valor: TipoFiltro) => void };

export default function SeletorTipoAtendimento(props: SeletorTipoAtendimentoProps) {
  if (props.modo === "formulario") {
    return <SeletorOpcoes nome="tipoAtendimento" rotulo="Tipo de Atendimento" valor={props.valor} onChange={props.onChange} opcoes={tiposAtendimento} />;
  }

  return <SeletorOpcoes nome="tipo-atendimento" rotulo="Tipo de atendimento" valor={props.valor} onChange={props.onChange} opcoes={opcoesFiltro} />;
}
