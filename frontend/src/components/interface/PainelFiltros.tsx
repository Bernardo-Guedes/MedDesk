import type { ReactNode } from "react";

function PainelFiltros({ children }: { children: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      {children}
    </div>
  );
}

export default PainelFiltros;
