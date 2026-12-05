import type { LucideIcon } from "lucide-react";

interface CardStatProps {
  titulo: string;
  numero: string;
  texto: string;
  icone: LucideIcon;
  variante?: "padrao" | "disponivel" | "ocupado";
}

const estilos = {
  padrao: { icone: "bg-blue-100 text-principal", numero: "text-principal" },
  disponivel: { icone: "bg-emerald-100 text-emerald-700", numero: "text-emerald-700" },
  ocupado: { icone: "bg-red-100 text-red-700", numero: "text-red-700" },
};

function CardStat({ titulo, numero, texto, icone: Icone, variante = "padrao" }: CardStatProps) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl bg-white p-5 shadow-md shadow-slate-900/10">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold tracking-wide text-slate-700">{titulo}</h2>
          <p className={`mt-2 text-4xl font-bold tabular-nums ${estilos[variante].numero}`}>{numero}</p>
        </div>
        <span className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${estilos[variante].icone}`}>
          <Icone size={22} aria-hidden="true" />
        </span>
      </div>
      <p className="text-sm text-slate-600">{texto}</p>
    </div>
  );
}

export default CardStat;
