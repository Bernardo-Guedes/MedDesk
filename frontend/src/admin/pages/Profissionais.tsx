import ItemLista from "@/components/interface/ItemLista";
import CampoBusca from "@/components/interface/CampoBusca";
import { UserRoundPlus, UserShield } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router";
import SeloCategoria from "@/components/interface/SeloCategoria";
import SeletorFiltro from "@/components/interface/SeletorFiltro";
import { Carregando, MensagemErro } from "@/components/interface/EstadoCarregamento";
import { useApi } from "@/hooks/useApi";
import { profissionaisService } from "@/services/profissionais";
import type { Categoria, Especialidade } from "@/types/api";
import { rotuloCategoria, rotuloEspecialidade } from "@/utils/rotulos";

function normalizarBusca(texto: string) {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

// Os filtros usam os nomes dos enums do backend (a especialidade Pediatria não existe no backend)
const categorias = Object.entries(rotuloCategoria) as [Categoria, string][];
const especialidades = Object.entries(rotuloEspecialidade) as [Especialidade, string][];

function Profissionais() {
  const location = useLocation();
  const estado: unknown = location.state;
  const cadastrado = typeof estado === "object" && estado !== null
    && "profissionalCadastrado" in estado && estado.profissionalCadastrado === true;
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("");
  const [especialidade, setEspecialidade] = useState("");
  const { dados: profissionais, carregando, erro, recarregar } = useApi(() => profissionaisService.listar(), []);
  const termo = normalizarBusca(busca.trim());
  const filtrados = (profissionais ?? [])
    .filter((profissional) =>
      normalizarBusca(profissional.nome).includes(termo) &&
      (!categoria || profissional.categoria === categoria) &&
      (!especialidade || profissional.especialidade === especialidade),
    )
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  return (
    <div>
      <div className="bg-white p-5 flex gap-3 items-center text-3xl font-medium text-principal">
        <UserShield size={40} />
        Profissionais
      </div>
      <div className="mt-8">
        <div className="mx-10 mb-6 flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <CampoBusca value={busca} onChange={setBusca} className="w-full max-w-64" />
          <div className="ml-auto flex flex-wrap justify-end gap-4">
            <SeletorFiltro
              id="filtro-categoria"
              rotulo="Categoria"
              rotuloLateral
              valor={categoria}
              onChange={setCategoria}
              opcoes={[
                { valor: "", texto: "Todas as categorias" },
                ...categorias.map(([valor, texto]) => ({ valor, texto })),
              ]}
            />
            <SeletorFiltro
              id="filtro-especialidade"
              rotulo="Especialidade"
              rotuloLateral
              valor={especialidade}
              onChange={setEspecialidade}
              opcoes={[
                { valor: "", texto: "Todas as especialidades" },
                ...especialidades.map(([valor, texto]) => ({ valor, texto })),
              ]}
            />
            <Link
              to="/admin/profissionais/novo"
              className="inline-flex items-center gap-2 rounded-full bg-principal px-4 py-2 font-semibold text-white transition-colors hover:bg-principal-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque"
            >
              <UserRoundPlus size={18} aria-hidden="true" />
              Cadastrar profissional
            </Link>
          </div>
        </div>
        {cadastrado && <p role="status" className="mx-10 mb-6 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">Profissional cadastrado com sucesso.</p>}
        {carregando ? (
          <Carregando />
        ) : erro ? (
          <MensagemErro mensagem={erro} aoTentarNovamente={recarregar} />
        ) : filtrados.length ? filtrados.map((profissional) => (
          <ItemLista
            key={profissional.id}
            nome={profissional.nome}
            destaque={<SeloCategoria categoria={rotuloCategoria[profissional.categoria]} />}
            detalhes={[
              ...(profissional.especialidade ? [rotuloEspecialidade[profissional.especialidade]] : []),
              ...(profissional.categoria === "CIRURGIAO" && profissional.atuacaoCirurgica ? [profissional.atuacaoCirurgica] : []),
              profissional.registroProfissional,
            ]}
          />
        )) : (
          <p role="status" className="mx-10 text-slate-600">Nenhum profissional encontrado para os filtros selecionados.</p>
        )}
      </div>
    </div>
  );
}

export default Profissionais;
