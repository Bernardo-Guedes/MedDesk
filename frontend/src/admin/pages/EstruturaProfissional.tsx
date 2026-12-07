import { useEffect, useState, type FormEvent } from "react";
import { Outlet } from "react-router";
import { UserRound } from "lucide-react";
import BarraLateral, { type LinkNavegacao } from "@/components/estrutura/BarraLateral";
import Cabecalho from "@/components/estrutura/Cabecalho";
import TituloPagina from "@/components/estrutura/TituloPagina";
import { BotaoPrincipal } from "@/components/interface/Botao";
import { Carregando, MensagemErro } from "@/components/interface/EstadoCarregamento";
import { useProfissionalAtual } from "@/admin/pages/ProfissionalAtual";
import { useApi } from "@/hooks/useApi";
import { profissionaisService } from "@/services/profissionais";
import { cargoDoProfissional } from "@/utils/rotulos";

function SeletorProfissional() {
  const { definir, aviso } = useProfissionalAtual();
  const [escolhido, setEscolhido] = useState("");
  const { dados, carregando, erro, recarregar } = useApi(() => profissionaisService.listar(), []);
  const profissionais = [...(dados ?? [])].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  const entrar = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (escolhido) definir(escolhido);
  };

  return (
    <div>
      <TituloPagina icone={UserRound} titulo="Área do Profissional" />
      {carregando ? (
        <Carregando />
      ) : erro ? (
        <MensagemErro mensagem={erro} aoTentarNovamente={recarregar} />
      ) : (
        <form onSubmit={entrar} className="mx-auto mt-8 flex max-w-xl flex-col gap-4 rounded-2xl bg-white p-6 shadow-sm md:p-8">
          {aviso && <p role="alert" className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">{aviso}</p>}
          <label htmlFor="seletor-profissional" className="text-lg font-semibold text-principal">
            Com qual profissional você deseja entrar?
          </label>
          <select
            id="seletor-profissional"
            value={escolhido}
            onChange={(e) => setEscolhido(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-11 text-base text-slate-700 outline-none focus:border-principal focus:ring-2 focus:ring-destaque"
            required
          >
            <option value="" disabled>Selecione um profissional</option>
            {profissionais.map((p) => (
              <option key={p.id} value={p.id}>{p.nome} · {cargoDoProfissional(p)}</option>
            ))}
          </select>
          <div className="flex justify-end">
            <BotaoPrincipal texto="Entrar" submit disabled={!escolhido} />
          </div>
        </form>
      )}
    </div>
  );
}

export default function EstruturaProfissional({ links }: { links: readonly LinkNavegacao[] }) {
  const { id, limpar } = useProfissionalAtual();
  const { dados: profissional, carregando, erro, status, recarregar } = useApi(
    () => (id ? profissionaisService.buscar(id) : Promise.resolve(null)), [id]);

  // Se o banco foi recriado, o id salvo deixa de existir: limpa e volta ao seletor
  useEffect(() => {
    if (status === 404) limpar("O profissional salvo neste navegador não existe mais. Selecione novamente.");
  }, [status, limpar]);

  const conteudo = !id ? (
    <SeletorProfissional />
  ) : carregando ? (
    <Carregando />
  ) : erro || !profissional ? (
    <MensagemErro mensagem={erro ?? "Erro inesperado."} aoTentarNovamente={recarregar} />
  ) : (
    <Outlet />
  );

  return (
    <div className="flex h-screen flex-col bg-background">
      <Cabecalho
        nome={profissional && id ? profissional.nome : "Profissional de Saúde"}
        cargo={profissional && id ? cargoDoProfissional(profissional) : "Selecione seu perfil"}
      />
      <main className="flex min-h-0 flex-1">
        <BarraLateral links={links} />
        <div className="min-w-0 flex-1 overflow-y-auto">
          {conteudo}
        </div>
      </main>
    </div>
  );
}
