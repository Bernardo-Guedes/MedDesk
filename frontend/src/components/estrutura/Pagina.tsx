import { useEffect, type ReactNode } from "react";

export default function Pagina({ titulo, children }: { titulo: string; children: ReactNode }) {
  useEffect(() => {
    document.title = `MedDesk | ${titulo}`;
  }, [titulo]);

  return children;
}
