import { Avatar, AlternativaAvatar, ImagemAvatar } from "./Avatar";
import type { ReactNode } from "react";
import { iniciais } from "@/utils/formatos";


interface ItemListaProps {
  nome: string;
  cargo?: string;
  detalhes?: string[];
  imagem?: string | null;
  compacto?: boolean;
  destaque?: ReactNode;
}

function ItemLista({
  nome,
  cargo,
  detalhes = [],
  imagem = null,
  compacto = false,
  destaque,
}: ItemListaProps) {
  return (
    <div className={`flex flex-wrap justify-between items-center gap-3 px-5 py-3 bg-white max-h-max ${compacto ? "rounded-3xl sm:rounded-full" : "rounded-full mx-10 mb-4"}`}>
      <div className="flex min-w-0 gap-4 items-center">
        <Avatar className="size-14 shrink-0 shadow-sm border-2 border-destaque">
          {imagem && <ImagemAvatar src={imagem} />}
          <AlternativaAvatar className={`bg-gray-200 text-gray-500 font-semibold ${compacto ? "text-xl" : "text-2xl"}`}>
            {iniciais(nome)}
          </AlternativaAvatar>
        </Avatar>
        <div className="flex flex-col">
            <span className="font-bold text-lg">{nome}</span>
            {cargo && <span className="text-sm font-semibold">{cargo}</span>}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {destaque}
        {detalhes.map((detalhe) => (
          <span key={detalhe} className="border-2 border-destaque rounded-full px-2 py-1 text-sm font-semibold">
            {detalhe}
          </span>
        ))}
      </div>
    </div>
  );
}

export default ItemLista;
