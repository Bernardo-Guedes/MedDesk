import logo from "@/assets/images/logoMedDesk.png";
import { Avatar, AlternativaAvatar, ImagemAvatar } from "@/components/interface/Avatar";

// DADOS DE EXEMPLO — Foto e iniciais exibidas no cabeçalho.
const avatarExemplo = { foto: "https://randomuser.me/api/portraits/men/32.jpg", iniciais: "BG" };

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
            <ImagemAvatar src={avatarExemplo.foto} />
            <AlternativaAvatar className="bg-gray-200 text-gray-500 text-5xl font-semibold">
              {avatarExemplo.iniciais}
            </AlternativaAvatar>
          </Avatar>
        </div>
      </div>
    </header>
  );
}

export default Cabecalho;
