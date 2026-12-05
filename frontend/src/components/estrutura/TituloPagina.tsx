import type { LucideIcon } from "lucide-react";

function TituloPagina({ icone: Icone, titulo }: { icone: LucideIcon; titulo: string }) {
  return (
    <div className="flex items-center gap-3 bg-white p-5 text-3xl font-medium text-principal">
      <Icone size={40} aria-hidden="true" className="shrink-0" />
      <h1>{titulo}</h1>
    </div>
  );
}

export default TituloPagina;
