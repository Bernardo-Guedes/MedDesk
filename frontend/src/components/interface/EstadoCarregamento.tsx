import { Link } from "react-router";
import { LoaderCircle } from "lucide-react";

export function Carregando({ texto = "Carregando..." }: { texto?: string }) {
  return (
    <div role="status" className="m-5 flex items-center gap-3 rounded-xl bg-white p-5 text-slate-600 md:m-8">
      <LoaderCircle size={20} aria-hidden="true" className="shrink-0 animate-spin text-principal" />
      <span>{texto}</span>
    </div>
  );
}

interface MensagemErroProps {
  mensagem: string;
  voltarPara?: string;
  textoVoltar?: string;
  aoTentarNovamente?: () => void;
}

export function MensagemErro({ mensagem, voltarPara, textoVoltar = "Voltar à lista", aoTentarNovamente }: MensagemErroProps) {
  return (
    <div role="alert" className="m-5 flex flex-col items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-5 text-red-700 md:m-8">
      <p>{mensagem}</p>
      <div className="flex flex-wrap gap-3">
        {aoTentarNovamente && (
          <button type="button" onClick={aoTentarNovamente} className="rounded-full border border-red-300 px-4 py-2 font-semibold hover:bg-red-100">
            Tentar novamente
          </button>
        )}
        {voltarPara && (
          <Link to={voltarPara} className="rounded-full bg-principal px-4 py-2 font-semibold text-white hover:bg-principal-hover">
            {textoVoltar}
          </Link>
        )}
      </div>
    </div>
  );
}
