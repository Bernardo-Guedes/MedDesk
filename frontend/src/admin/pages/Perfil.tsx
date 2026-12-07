import { useState, type FormEvent } from "react";
import { UserRound } from "lucide-react";
import TituloPagina from "@/components/estrutura/TituloPagina";
import { Avatar, AlternativaAvatar } from "@/components/interface/Avatar";
import { BotaoPerigo, BotaoPrincipal, BotaoSecundario } from "@/components/interface/Botao";
import CampoInformacao from "@/components/interface/CampoInformacao";
import SituacaoAtendimento from "@/components/interface/SituacaoAtendimento";
import SeloCategoria from "@/components/interface/SeloCategoria";
import { Carregando, MensagemErro } from "@/components/interface/EstadoCarregamento";
import { useProfissionalAtual } from "@/admin/pages/ProfissionalAtual";
import { mensagemDeErro, useApi } from "@/hooks/useApi";
import { profissionaisService } from "@/services/profissionais";
import type { ProfissionalRequest } from "@/types/api";
import { iniciais, mascararTelefone } from "@/utils/formatos";
import { rotuloCategoria, rotuloEspecialidade } from "@/utils/rotulos";

function Perfil() {
  const { id, limpar } = useProfissionalAtual();
  const { dados: atual, setDados, carregando, erro, recarregar } = useApi(
    () => profissionaisService.buscar(id ?? ""), [id]);
  const [rascunho, setRascunho] = useState<{ telefone: string; email: string } | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [erroEdicao, setErroEdicao] = useState<string | null>(null);

  if (carregando) return <Carregando />;
  if (erro || !atual) return <MensagemErro mensagem={erro ?? "Erro inesperado."} aoTentarNovamente={recarregar} />;

  const editando = rascunho !== null;
  const valores = rascunho ?? { telefone: atual.telefone, email: atual.email };
  const detalhe = atual.categoria === "ESPECIALISTA" && atual.especialidade
    ? { rotulo: "Especialidade", valor: rotuloEspecialidade[atual.especialidade] }
    : atual.categoria === "CIRURGIAO"
      ? { rotulo: "Atuação cirúrgica", valor: atual.atuacaoCirurgica ?? "-" }
      : null;

  const salvar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!rascunho) return;
    // O PUT exige o ProfissionalRequest completo: parte do objeto carregado e troca só o que foi editado
    const corpo: ProfissionalRequest = {
      categoria: atual.categoria,
      nome: atual.nome,
      registroProfissional: atual.registroProfissional,
      telefone: rascunho.telefone,
      email: rascunho.email,
      especialidade: atual.especialidade,
      atuacaoCirurgica: atual.atuacaoCirurgica,
    };
    setEnviando(true);
    setErroEdicao(null);
    try {
      setDados(await profissionaisService.atualizar(atual.id, corpo));
      setRascunho(null);
      setMensagem("Alterações salvas.");
    } catch (e) {
      setErroEdicao(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div>
      <TituloPagina icone={UserRound} titulo="O Meu Perfil" />

      <div className="mx-auto max-w-5xl p-5 md:p-8">
        <form onSubmit={salvar} className="rounded-2xl bg-white p-6 shadow-sm md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-principal">Informações Pessoais</h2>
            {editando ? (
              <div className="flex flex-wrap gap-3">
                <BotaoPerigo
                  texto="Cancelar"
                  disabled={enviando}
                  onClick={() => {
                    setRascunho(null);
                    setErroEdicao(null);
                    setMensagem("Alterações não guardadas foram descartadas.");
                  }}
                />
                <BotaoPrincipal texto={enviando ? "Salvando..." : "Guardar Alterações"} submit disabled={enviando} />
              </div>
            ) : (
              <div className="flex flex-wrap gap-3">
                <BotaoSecundario texto="Trocar profissional" onClick={() => limpar()} />
                <BotaoPrincipal texto="Alterar" onClick={() => {
                  setMensagem("");
                  setRascunho({ telefone: atual.telefone, email: atual.email });
                }} />
              </div>
            )}
          </div>

          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <Avatar className="size-24 shrink-0 border-2 border-destaque">
              <AlternativaAvatar className="bg-blue-100 text-3xl font-bold text-principal">
                {iniciais(atual.nome)}
              </AlternativaAvatar>
            </Avatar>
            <div>
              <h3 className="text-2xl font-bold text-slate-800">{atual.nome}</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                <SeloCategoria categoria={rotuloCategoria[atual.categoria]} />
                {detalhe && <SituacaoAtendimento texto={detalhe.valor} />}
                <SituacaoAtendimento texto={atual.registroProfissional} />
              </div>
            </div>
          </div>
          <hr className="my-6 border-slate-200" />
          {erroEdicao && <p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">{erroEdicao}</p>}
          <dl className="grid gap-5 md:grid-cols-2">
            <CampoInformacao rotulo="Nome" valor={atual.nome} />
            <CampoInformacao rotulo="Registro profissional" valor={atual.registroProfissional} />
            {detalhe && <CampoInformacao rotulo={detalhe.rotulo} valor={detalhe.valor} />}
            <CampoInformacao
              rotulo="Telefone"
              valor={valores.telefone}
              tipo="tel"
              editando={editando}
              onChange={(telefone) => {
                setRascunho((r) => (r ? { ...r, telefone: mascararTelefone(telefone) } : r));
                setMensagem("");
              }}
            />
            <div className="md:col-span-2">
              <CampoInformacao
                rotulo="E-mail para contato"
                valor={valores.email}
                tipo="email"
                editando={editando}
                onChange={(email) => {
                  setRascunho((r) => (r ? { ...r, email } : r));
                  setMensagem("");
                }}
              />
            </div>
          </dl>
          {mensagem && <p role="status" className="mt-3 text-sm text-slate-700">{mensagem}</p>}
        </form>
      </div>
    </div>
  );
}

export default Perfil;
