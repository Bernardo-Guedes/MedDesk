import ItemLista from "@/components/interface/ItemLista";
import CampoBusca from "@/components/interface/CampoBusca";
import { UserShield } from "lucide-react";
import { useState } from "react";
import SeloCategoria, { type CategoriaProfissional } from "@/components/interface/SeloCategoria";
import SeletorFiltro from "@/components/interface/SeletorFiltro";

function normalizarBusca(texto: string) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

type Profissional =
  | { nome: string; categoria: "Especialista"; especialidade: string }
  | { nome: string; categoria: Exclude<CategoriaProfissional, "Especialista"> };

// DADOS DE EXEMPLO
const cpfExemplo = "CPF 234.567.890-11";

const profissionais: Profissional[] = [
  { nome: "Dr. Carlos Sales", categoria: "Especialista", especialidade: "Pediatria" },
  { nome: "Dr. Roberto Almeida", categoria: "Especialista", especialidade: "Ortopedia" },
  { nome: "Dr. Augusto Faria", categoria: "Cirurgião" },
  { nome: "Dra. Marina Costa", categoria: "Clínico Geral" },
];
///////////////////////////////////////

const especialidades = [...new Set(
  profissionais.flatMap((profissional) =>
    profissional.categoria === "Especialista" ? [profissional.especialidade] : [],
  ),
)].sort((a, b) => a.localeCompare(b, "pt-BR"));

function Profissionais() {
  const [busca, setBusca] = useState("");
  const [categoria, setCategoria] = useState("");
  const [especialidade, setEspecialidade] = useState("");
  const termo = normalizarBusca(busca.trim());
  const filtrados = profissionais.filter((profissional) =>
    normalizarBusca(profissional.nome).includes(termo) &&
    (!categoria || profissional.categoria === categoria) &&
    (!especialidade ||
      (profissional.categoria === "Especialista" && profissional.especialidade === especialidade)),
  );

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
                { valor: "Clínico Geral", texto: "Clínico Geral" },
                { valor: "Especialista", texto: "Especialista" },
                { valor: "Cirurgião", texto: "Cirurgião" },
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
                ...especialidades.map((item) => ({ valor: item, texto: item })),
              ]}
            />
          </div>
        </div>
        {filtrados.length ? filtrados.map((profissional) => (
          <ItemLista
            key={profissional.nome}
            nome={profissional.nome}
            destaque={<SeloCategoria categoria={profissional.categoria} />}
            detalhes={[
              ...(profissional.categoria === "Especialista" ? [profissional.especialidade] : []),
              cpfExemplo,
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
