import { UsersRound } from "lucide-react";
import SeloCategoria, { type CategoriaProfissional } from "@/components/interface/SeloCategoria";

// DADOS DE EXEMPLO
const atendimentosPorProfissional: {
  nome: string;
  categoria: CategoriaProfissional;
  total: number;
}[] = [
  { nome: "Dr. Carlos Sales", categoria: "Especialista", total: 32 },
  { nome: "Dr. Roberto Almeida", categoria: "Especialista", total: 28 },
  { nome: "Dr. Augusto Faria", categoria: "Cirurgião", total: 20 },
  { nome: "Dra. Marina Costa", categoria: "Clínico Geral", total: 35 },
  { nome: "Dra. Helena Martins", categoria: "Especialista", total: 24 },
  { nome: "Dr. Rafael Oliveira", categoria: "Clínico Geral", total: 30 },
  { nome: "Dra. Beatriz Santos", categoria: "Cirurgião", total: 18 },
];
///////////////////////////////////////

const profissionaisOrdenados = [...atendimentosPorProfissional].sort((a, b) => b.total - a.total);
const maiorTotal = Math.max(1, ...profissionaisOrdenados.map(({ total }) => total));

export default function PainelAtendimentosPorProfissional() {
  return (
    <section
      aria-labelledby="atendimentos-profissional"
      className="mx-5 mb-5 mt-8 flex min-w-0 flex-col rounded-2xl bg-white p-5 shadow-md shadow-slate-900/10 md:mx-8 lg:ml-0 lg:min-h-0 lg:self-stretch"
    >
      <h2 id="atendimentos-profissional" className="flex items-center gap-3 text-lg font-semibold text-principal">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-100">
          <UsersRound size={22} aria-hidden="true" />
        </span>
        Atendimentos por profissional
      </h2>
      <ol
        aria-labelledby="atendimentos-profissional"
        tabIndex={0}
        className="mt-3 divide-y divide-slate-100 lg:min-h-0 lg:overflow-y-auto lg:pr-2"
      >
        {profissionaisOrdenados.map(({ nome, categoria, total }) => (
          <li key={nome} className="py-3">
            <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
              <div className="min-w-0">
                <p className="font-semibold text-slate-800">{nome}</p>
                <div className="mt-1.5">
                  <SeloCategoria categoria={categoria} />
                </div>
              </div>
              <p className="text-right text-xs text-slate-600">
                <span className="block text-2xl font-bold leading-tight tabular-nums text-principal">{total}</span>
                atendimentos
              </p>
            </div>
            <div aria-hidden="true" className="mt-3 h-1.5 overflow-hidden rounded-full bg-blue-50">
              <div className="h-full rounded-full bg-principal" style={{ width: `${total / maiorTotal * 100}%` }} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
