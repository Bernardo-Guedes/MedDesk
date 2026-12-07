import { useState } from "react";
import { UserRound } from "lucide-react";
import { useNavigate, useParams } from "react-router";
import HistoricoPaciente from "@/components/pacientes/HistoricoPaciente";
import TituloPagina from "@/components/estrutura/TituloPagina";
import CabecalhoPaciente from "@/components/pacientes/CabecalhoPaciente";
import CampoInformacao from "@/components/interface/CampoInformacao";
import { BotaoPerigo, BotaoPrincipal } from "@/components/interface/Botao";
import { Carregando, MensagemErro } from "@/components/interface/EstadoCarregamento";
import { mensagemDeErro, useApi } from "@/hooks/useApi";
import { pacientesService } from "@/services/pacientes";
import type { Internacao, Paciente, PacienteRequest } from "@/types/api";
import { calcularIdade, formatarData } from "@/utils/datas";
import { formatarCpf, iniciais, mascararTelefone } from "@/utils/formatos";

const campoData = "w-full rounded-xl border border-principal bg-white px-4 py-3 text-base text-slate-700 outline-none focus:ring-2 focus:ring-destaque";

async function carregar(pacienteId: string) {
  const [paciente, internacoesAtivas] = await Promise.all([
    pacientesService.buscar(pacienteId),
    pacientesService.atendimentos(pacienteId, "INTERNACAO", "ATIVA"),
  ]);
  return { paciente, internacao: (internacoesAtivas as Internacao[])[0] ?? null };
}

const paraRequest = (p: Paciente): PacienteRequest => ({
  nome: p.nome, cpf: p.cpf, dataNascimento: p.dataNascimento,
  telefone: p.telefone, endereco: p.endereco, email: p.email,
});

function DetalhesPaciente() {
  const { pacienteId = "" } = useParams();
  const navigate = useNavigate();
  const { dados, setDados, carregando, erro, status, recarregar } = useApi(() => carregar(pacienteId), [pacienteId]);
  const [rascunho, setRascunho] = useState<PacienteRequest | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [erroEdicao, setErroEdicao] = useState<string | null>(null);

  if (carregando) return <Carregando />;
  if (erro || !dados) {
    return (
      <MensagemErro
        mensagem={status === 404 ? "Paciente não encontrado." : erro ?? "Erro inesperado."}
        voltarPara="/admin/pacientes"
        aoTentarNovamente={status === 404 ? undefined : recarregar}
      />
    );
  }

  const { paciente, internacao } = dados;
  const editando = rascunho !== null;

  const salvar = async () => {
    if (!rascunho) return;
    setEnviando(true);
    setErroEdicao(null);
    try {
      const atualizado = await pacientesService.atualizar(paciente.id, rascunho);
      setDados({ ...dados, paciente: atualizado });
      setRascunho(null);
    } catch (e) {
      // Mantém o que o usuário digitou e mostra a mensagem + detalhes do backend
      setErroEdicao(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  };

  const atualizar = (campo: keyof PacienteRequest) => (valor: string) =>
    setRascunho((atual) => (atual ? { ...atual, [campo]: valor } : atual));

  const valores = rascunho ?? paraRequest(paciente);

  return (
    <div>
      <TituloPagina icone={UserRound} titulo="Detalhes do Paciente" />

      <div className="mx-auto flex max-w-5xl flex-col gap-8 p-5 md:p-8">
        <div>
          <BotaoPrincipal
            texto="Voltar"
            onClick={() => navigate("/admin/pacientes")}
          />
        </div>
        <section className="rounded-2xl bg-white p-6 shadow-sm md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-principal">
              Informações do Paciente
            </h2>
            {editando ? (
              <div className="flex gap-3">
                <BotaoPerigo
                  texto="Cancelar"
                  disabled={enviando}
                  onClick={() => {
                    setRascunho(null);
                    setErroEdicao(null);
                  }}
                />
                <BotaoPrincipal texto={enviando ? "Salvando..." : "Salvar"} onClick={salvar} disabled={enviando} />
              </div>
            ) : (
              <BotaoPrincipal texto="Editar dados" onClick={() => setRascunho(paraRequest(paciente))} />
            )}
          </div>

          <CabecalhoPaciente
            nome={paciente.nome}
            iniciais={iniciais(paciente.nome)}
            idade={`${calcularIdade(paciente.dataNascimento)} anos`}
            status={internacao ? `Internado · Quarto ${internacao.quarto.numeroIdentificacao}` : undefined}
            statusAtendimento="emAndamento"
          />

          <hr className="my-6 border-slate-200" />

          {erroEdicao && <p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">{erroEdicao}</p>}

          <dl className="grid gap-5 md:grid-cols-2">
            {editando ? (
              <CampoInformacao rotulo="Nome" valor={valores.nome} editando onChange={atualizar("nome")} />
            ) : null}
            <CampoInformacao
              rotulo="CPF"
              valor={editando ? valores.cpf : formatarCpf(valores.cpf)}
              editando={editando}
              onChange={atualizar("cpf")}
            />
            {editando ? (
              <div className="flex min-w-0 flex-col gap-2">
                <dt className="text-sm font-semibold text-slate-700">Data de Nascimento</dt>
                <dd>
                  <input
                    type="date"
                    aria-label="Data de Nascimento"
                    value={valores.dataNascimento}
                    onChange={(e) => atualizar("dataNascimento")(e.target.value)}
                    className={campoData}
                  />
                </dd>
              </div>
            ) : (
              <CampoInformacao rotulo="Data de Nascimento" valor={formatarData(valores.dataNascimento)} />
            )}
            <CampoInformacao
              rotulo="Telefone"
              valor={valores.telefone}
              tipo="tel"
              editando={editando}
              onChange={(valor) => atualizar("telefone")(mascararTelefone(valor))}
            />
            <CampoInformacao
              rotulo="E-mail para contato"
              valor={valores.email}
              tipo="email"
              editando={editando}
              onChange={atualizar("email")}
            />
            <div className="md:col-span-2">
              <CampoInformacao
                rotulo="Endereço"
                valor={valores.endereco}
                editando={editando}
                onChange={atualizar("endereco")}
              />
            </div>
          </dl>
        </section>

        <HistoricoPaciente pacienteId={paciente.id} />
      </div>
    </div>
  );
}

export default DetalhesPaciente;
