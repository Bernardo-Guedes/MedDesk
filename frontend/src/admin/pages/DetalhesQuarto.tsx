import { useState } from "react";
import { BedDouble } from "lucide-react";
import { useNavigate, useParams } from "react-router";
import { BotaoPerigo, BotaoPrincipal, BotaoSecundario } from "@/components/interface/Botao";
import SituacaoAtendimento from "@/components/interface/SituacaoAtendimento";
import { Carregando } from "@/components/interface/EstadoCarregamento";
import { mensagemDeErro, useApi } from "@/hooks/useApi";
import { quartosService } from "@/services/quartos";
import { internacoesService } from "@/services/internacoes";
import type { Internacao } from "@/types/api";
import { formatarData } from "@/utils/datas";

async function carregar(numero: number) {
  const [quarto, internacoes] = await Promise.all([
    quartosService.buscar(numero),
    internacoesService.listar({ numeroQuarto: numero, ativas: true }),
  ]);
  return { quarto, internacoes };
}

function DetalhesQuarto() {
  const { numeroQuarto } = useParams();
  const numero = Number(numeroQuarto);
  const navigate = useNavigate();
  const { dados, carregando, erro, status, recarregar } = useApi(() => carregar(numero), [numero]);
  const [confirmando, setConfirmando] = useState<Internacao | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [erroAcao, setErroAcao] = useState<string | null>(null);

  const darAlta = async (internacao: Internacao) => {
    setEnviando(true);
    setErroAcao(null);
    try {
      await internacoesService.alta(internacao.id);
      setConfirmando(null);
      recarregar();
    } catch (e) {
      setErroAcao(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  };

  const quarto = dados?.quarto;
  const internacoes = dados?.internacoes ?? [];
  const lotado = quarto?.situacaoAtual === "OCUPADO";

  return (
    <div>
      <div className="flex items-center gap-3 bg-white p-5 text-3xl font-medium text-principal">
        <BedDouble size={40} aria-hidden="true" />
        <h1>{quarto ? `Quarto ${quarto.numeroIdentificacao}` : "Detalhes do Quarto"}</h1>
      </div>
      <div className="mx-auto flex max-w-5xl flex-col gap-8 p-5 md:p-8">
        <div>
          <BotaoPrincipal texto="Voltar" onClick={() => navigate("/admin/internacoes")} />
        </div>
        {carregando && !dados ? (
          <Carregando />
        ) : (
          <section className="rounded-2xl bg-white p-6 shadow-sm md:p-8">
            {erro || !quarto ? (
              <>
                <h2 className="text-2xl font-semibold">{status === 404 ? "Quarto não encontrado" : "Erro ao carregar o quarto"}</h2>
                <p role="alert" className="py-5 text-red-700">
                  {status === 404
                    ? "Não foi possível encontrar esse quarto. Volte para Quartos e selecione um quarto da lista."
                    : erro}
                </p>
              </>
            ) : (
              <>
                <div className="flex flex-col gap-3 border-b border-slate-200 pb-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-2xl font-semibold">Quarto {quarto.numeroIdentificacao}</h2>
                    <p className={`mt-2 font-bold ${lotado ? "text-red-700" : "text-emerald-700"}`}>
                      {lotado ? "Ocupado" : "Disponível"}
                    </p>
                  </div>
                  <p className="font-semibold text-slate-600">
                    {quarto.pacientes.length} de {quarto.capacidadeMaximaPacientes} {quarto.capacidadeMaximaPacientes === 1 ? "leito ocupado" : "leitos ocupados"}
                  </p>
                </div>
                {erroAcao && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">{erroAcao}</p>}
                {internacoes.length ? (
                  <>
                    <h3 className="mb-3 mt-6 text-lg font-semibold text-principal">Pacientes neste quarto</h3>
                    <div className="flex flex-col gap-4">
                      {internacoes.map((internacao, indice) => (
                        <article key={internacao.id} className="flex flex-col items-start gap-4 rounded-2xl border border-slate-200 p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex min-w-0 flex-col gap-3">
                            <span className="font-semibold text-slate-800">{internacao.paciente.nome}</span>
                            <div className="flex flex-wrap gap-2">
                              <SituacaoAtendimento texto={`Leito ${indice + 1}`} />
                              <SituacaoAtendimento texto={`Entrada: ${formatarData(internacao.dataEntrada)}`} />
                              <SituacaoAtendimento texto={`Alta prevista: ${formatarData(internacao.dataPrevistaAlta)}`} />
                            </div>
                          </div>
                          {confirmando?.id === internacao.id ? (
                            <div role="group" aria-label={`Confirmar alta de ${internacao.paciente.nome}`} className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-semibold text-slate-700">Confirmar alta?</span>
                              <BotaoSecundario texto="Não" disabled={enviando} onClick={() => setConfirmando(null)} />
                              <BotaoPerigo texto={enviando ? "Removendo..." : "Sim, dar alta"} disabled={enviando} onClick={() => darAlta(internacao)} />
                            </div>
                          ) : (
                            <BotaoPerigo
                              texto="Remover"
                              ariaLabel={`Dar alta e remover ${internacao.paciente.nome} do quarto`}
                              disabled={enviando}
                              onClick={() => {
                                setErroAcao(null);
                                setConfirmando(internacao);
                              }}
                            />
                          )}
                        </article>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="py-5 text-slate-600">Este quarto está disponível e não possui pacientes internados.</p>
                )}
              </>
            )}
          </section>
        )}
      </div>
    </div>
  );
}

export default DetalhesQuarto;
