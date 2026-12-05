import { useState } from "react";
import RegistroHistorico from "./RegistroHistorico";

type AbaHistorico = "consultas" | "internacoes";

export default function HistoricoPaciente() {
  const [abaAtiva, setAbaAtiva] = useState<AbaHistorico>("consultas");

  return (
    <section>
      <h2 className="mb-5 text-xl font-semibold text-principal">
        Histórico de Atendimentos
      </h2>

      <div
        className="mb-5 flex w-fit gap-2 rounded-xl bg-slate-200 p-1"
        role="tablist"
        aria-label="Tipo de histórico"
      >
        <button
          id="aba-consultas"
          type="button"
          role="tab"
          aria-selected={abaAtiva === "consultas"}
          aria-controls="painel-consultas"
          onClick={() => setAbaAtiva("consultas")}
          className={`rounded-lg px-4 py-2 font-semibold transition-colors ${
            abaAtiva === "consultas"
              ? "bg-white text-principal shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Consultas (3)
        </button>
        <button
          id="aba-internacoes"
          type="button"
          role="tab"
          aria-selected={abaAtiva === "internacoes"}
          aria-controls="painel-internacoes"
          onClick={() => setAbaAtiva("internacoes")}
          className={`rounded-lg px-4 py-2 font-semibold transition-colors ${
            abaAtiva === "internacoes"
              ? "bg-white text-principal shadow-sm"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          Internações (2)
        </button>
      </div>

      {/* DADOS DE EXEMPLO — Consultas anteriores do paciente. */}
      <div
        id="painel-consultas"
        role="tabpanel"
        aria-labelledby="aba-consultas"
        hidden={abaAtiva !== "consultas"}
        className="flex flex-col gap-3"
      >
        <RegistroHistorico
          titulo="Dr. Carlos Sales"
          status="Concluída"
          statusAtendimento="concluida"
          detalhes={["14:00", "02/10/2026"]}
          to="/admin/consultas/1?origem=historico"
        />
        <RegistroHistorico
          titulo="Dra. Juliana Mendes"
          status="Cancelada"
          statusAtendimento="cancelada"
          detalhes={["09:15", "18/09/2026"]}
          to="/admin/consultas/2?origem=historico"
        />
        <RegistroHistorico
          titulo="Dr. Carlos Sales"
          status="Concluída"
          statusAtendimento="concluida"
          detalhes={["15:30", "05/08/2026"]}
          to="/admin/consultas/3?origem=historico"
        />
      </div>

      {/* DADOS DE EXEMPLO — Internações anteriores do paciente. */}
      <div
        id="painel-internacoes"
        role="tabpanel"
        aria-labelledby="aba-internacoes"
        hidden={abaAtiva !== "internacoes"}
        className="flex flex-col gap-3"
      >
        <RegistroHistorico
          titulo="Quarto 101 - Leito 1"
          status="Em andamento"
          statusAtendimento="emAndamento"
          detalhes={["Entrada 05/10/2026"]}
          to="/admin/internacoes/quartos/101"
        />
        <RegistroHistorico
          titulo="Quarto 201 - Leito 1"
          status="Alta"
          statusAtendimento="concluida"
          detalhes={["Entrada 10/03/2026", "Alta 14/03/2026"]}
        />
      </div>
    </section>
  );
}
