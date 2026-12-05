import { BedDouble, ChevronRight } from "lucide-react";
import { Link } from "react-router";

interface CartaoQuartoProps {
  numero: number;
  andar: number;
  leitosOcupados: number;
  leitosExistentes: number;
}

export function CartaoQuarto({ numero, andar, leitosOcupados, leitosExistentes }: CartaoQuartoProps) {
  const ocupado = leitosOcupados > 0;
  const ocupacao = leitosExistentes > 0 ? leitosOcupados / leitosExistentes * 100 : 0;

  return (
    <Link
      to={`/admin/internacoes/quartos/${numero}`}
      className="block h-full rounded-2xl bg-white p-5 shadow-md shadow-slate-900/10 transition-shadow hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-principal"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-principal">
            <BedDouble size={22} aria-hidden="true" />
          </span>
          <div>
            <h3 className="text-lg font-semibold text-slate-800">Quarto {numero}</h3>
            <p className="text-sm text-slate-600">{andar === 0 ? "Térreo" : `${andar}º andar`}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`rounded-full px-3 py-1 text-sm font-semibold ${ocupado ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>
            {ocupado ? "Ocupado" : "Disponível"}
          </span>
          <ChevronRight size={18} aria-hidden="true" className="text-slate-500" />
        </div>
      </div>
      <p className="mt-4 text-sm font-medium text-slate-700">
        {leitosOcupados} de {leitosExistentes} {leitosExistentes === 1 ? "leito ocupado" : "leitos ocupados"}
      </p>
      <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div className="h-full rounded-full bg-red-500" style={{ width: `${ocupacao}%` }} />
      </div>
    </Link>
  );
}
