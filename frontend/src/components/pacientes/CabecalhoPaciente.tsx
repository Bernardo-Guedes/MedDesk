import { Avatar, AlternativaAvatar } from "@/components/interface/Avatar";
import SituacaoAtendimento, {
  type TipoSituacaoAtendimento,
} from "@/components/interface/SituacaoAtendimento";

interface CabecalhoPacienteProps {
  nome: string;
  iniciais: string;
  idade: string;
  status?: string;
  statusAtendimento?: TipoSituacaoAtendimento;
}

function CabecalhoPaciente({
  nome,
  iniciais,
  idade,
  status,
  statusAtendimento = "neutro",
}: CabecalhoPacienteProps) {
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
      <Avatar className="size-24 shrink-0 border-2 border-destaque">
        <AlternativaAvatar className="bg-blue-100 text-3xl font-bold text-principal">
          {iniciais}
        </AlternativaAvatar>
      </Avatar>
      <div>
        <h3 className="text-2xl font-bold text-slate-800">{nome}</h3>
        <div className="mt-2 flex flex-wrap gap-2">
          <SituacaoAtendimento texto={idade} />
          {status && (
            <SituacaoAtendimento texto={status} status={statusAtendimento} />
          )}
        </div>
      </div>
    </div>
  );
}

export default CabecalhoPaciente;
