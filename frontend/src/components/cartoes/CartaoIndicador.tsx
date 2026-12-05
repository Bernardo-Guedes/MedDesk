import type { LucideIcon } from "lucide-react";

interface CartaoIndicadorProps {
  titulo: string;
  numero: string;
  texto?: string;
  icone: LucideIcon;
  compacto?: boolean;
  variante?: "padrao" | "disponivel" | "ocupado";
}

const estilos = {
  padrao: { icone: "bg-blue-100 text-principal", numero: "text-principal" },
  disponivel: { icone: "bg-emerald-100 text-emerald-700", numero: "text-emerald-700" },
  ocupado: { icone: "bg-red-100 text-red-700", numero: "text-red-700" },
};

function CartaoIndicador({ titulo, numero, texto, icone: Icone, variante = "padrao", compacto = false }: CartaoIndicadorProps) {
  return (
    <div className={`flex h-full flex-col gap-2 rounded-2xl bg-white shadow-md shadow-slate-900/10 ${compacto ? "p-3" : "p-5"}`}>
      <div className={`flex items-start justify-between ${compacto ? "gap-2" : "gap-3"}`}>
        <div className="min-w-0">
          <h2 className={`font-semibold text-slate-700 ${compacto ? "text-base leading-tight md:text-lg" : "text-sm tracking-wide"}`}>{titulo}</h2>
          <p className={`font-bold tabular-nums ${compacto ? "mt-1 text-3xl" : "mt-2 text-4xl"} ${estilos[variante].numero}`}>{numero}</p>
        </div>
        <span className={`flex shrink-0 items-center justify-center rounded-xl ${compacto ? "size-8" : "size-11"} ${estilos[variante].icone}`}>
          <Icone size={compacto ? 18 : 22} aria-hidden="true" />
        </span>
      </div>
      {texto && <p className="text-sm text-slate-600">{texto}</p>}
    </div>
  );
}

export default CartaoIndicador;
