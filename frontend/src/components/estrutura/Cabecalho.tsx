import logo from "@/assets/images/logoMedDesk.png";
import { Avatar, AlternativaAvatar } from "@/components/interface/Avatar";
import { iniciais } from "@/utils/formatos";

export interface CabecalhoProps {
  nome: string;
  cargo: string;
}

function Cabecalho({ nome, cargo }: CabecalhoProps) {
  return (
    <header>
      <div className="flex items-center justify-between px-10 py-3 bg-header">
        <img src={logo} alt="Logo MedDesk" className="w-25 ms-8" />
        <div className="flex gap-3">
          <div className="flex flex-col items-center">
            <span className="text-white font-semibold text-lg">
              {nome}
            </span>
            <span className="text-white font-semibold text-lg">
              {cargo}
            </span>
          </div>
          <Avatar className="size-14 shrink-0 shadow-sm border-2 border-destaque">
            <AlternativaAvatar className="bg-gray-200 text-gray-500 text-2xl font-semibold">
              {iniciais(nome)}
            </AlternativaAvatar>
          </Avatar>
        </div>
      </div>
    </header>
  );
}

export default Cabecalho;
