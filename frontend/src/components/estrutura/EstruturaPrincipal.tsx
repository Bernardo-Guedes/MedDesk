import { Outlet } from "react-router";
import BarraLateral, { type LinkNavegacao } from "./BarraLateral";
import Cabecalho, { type CabecalhoProps } from "./Cabecalho";

interface EstruturaPrincipalProps extends CabecalhoProps {
  links: readonly LinkNavegacao[];
}

function EstruturaPrincipal({ nome, cargo, links }: EstruturaPrincipalProps) {
  return (
    <div className="flex h-screen flex-col bg-background">
      <Cabecalho nome={nome} cargo={cargo} />
      <main className="flex min-h-0 flex-1">
        <BarraLateral links={links} />
        <div className="min-w-0 flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default EstruturaPrincipal;
