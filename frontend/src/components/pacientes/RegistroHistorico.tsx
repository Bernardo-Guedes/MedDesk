import { Link } from "react-router";
import SituacaoAtendimento, {
  type TipoSituacaoAtendimento,
} from "@/components/interface/SituacaoAtendimento";

interface RegistroHistoricoProps {
  titulo: string;
  status?: string;
  statusAtendimento?: TipoSituacaoAtendimento;
  detalhes: string[];
  to?: string;
}

function RegistroHistorico({
  titulo,
  status,
  statusAtendimento,
  detalhes,
  to,
}: RegistroHistoricoProps) {
  const conteudo = (
    <>
      <span className="font-semibold text-slate-800">{titulo}</span>
      <div className="flex flex-wrap gap-2">
        {status && <SituacaoAtendimento texto={status} status={statusAtendimento} />}
        {detalhes.map((detalhe) => (
          <SituacaoAtendimento key={detalhe} texto={detalhe} />
        ))}
      </div>
    </>
  );

  const className =
    "flex flex-col gap-3 rounded-xl bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:justify-between";

  return to ? (
    <Link to={to} className={className}>
      {conteudo}
    </Link>
  ) : (
    <article className={className}>{conteudo}</article>
  );
}

export default RegistroHistorico;
