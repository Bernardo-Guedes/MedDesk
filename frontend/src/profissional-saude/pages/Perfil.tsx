import { useEffect, useRef, useState, type FormEvent } from "react";
import { UserRound } from "lucide-react";
import TituloPagina from "@/components/estrutura/TituloPagina";
import { Avatar, AlternativaAvatar, ImagemAvatar } from "@/components/interface/Avatar";
import { BotaoPerigo, BotaoPrincipal } from "@/components/interface/Botao";
import CampoInformacao from "@/components/interface/CampoInformacao";
import SituacaoAtendimento from "@/components/interface/SituacaoAtendimento";
import SeloCategoria from "@/components/interface/SeloCategoria";

// DADOS DE EXEMPLO
const profissionalExemplo = {
  nomeExibicao: "Dr. Carlos Sales",
  nomeCompleto: "Carlos Eduardo Sales",
  cargo: "Pediatra",
  categoria: "Especialista",
  especialidade: "Pediatria",
  registro: "45892-MG",
} as const;

const contatoInicial = {
  telefone: "+55 (31) 98765-4321",
  email: "carlos.sales@meddesk.com",
};
///////////////////////////////////////

function Perfil() {
  const [contato, setContato] = useState(contatoInicial);
  const [rascunho, setRascunho] = useState(contatoInicial);
  const [foto, setFoto] = useState<string>();
  const [fotoRascunho, setFotoRascunho] = useState<string>();
  const urlsFoto = useRef(new Set<string>());
  const [mensagem, setMensagem] = useState("");
  const [erroFoto, setErroFoto] = useState("");
  const [editando, setEditando] = useState(false);

  useEffect(() => {
    const urls = urlsFoto.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const liberarFoto = (url: string | undefined) => {
    if (url) {
      URL.revokeObjectURL(url);
      urlsFoto.current.delete(url);
    }
  };

  const salvar = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setContato(rascunho);
    if (foto !== fotoRascunho) liberarFoto(foto);
    setFoto(fotoRascunho);
    setErroFoto("");
    setEditando(false);
    setMensagem("Alterações aplicadas nesta página.");
  };

  const cancelar = () => {
    setRascunho(contato);
    if (fotoRascunho !== foto) liberarFoto(fotoRascunho);
    setFotoRascunho(foto);
    setErroFoto("");
    setEditando(false);
    setMensagem("Alterações não guardadas foram descartadas.");
  };

  return (
    <div>
      <TituloPagina icone={UserRound} titulo="O Meu Perfil" />

      <div className="mx-auto max-w-5xl p-5 md:p-8">
        <form onSubmit={salvar} className="rounded-2xl bg-white p-6 shadow-sm md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-principal">Informações Pessoais</h2>
            {editando ? (
              <div className="flex flex-wrap gap-3">
                <BotaoPerigo texto="Cancelar" onClick={cancelar} />
                <BotaoPrincipal texto="Guardar Alterações" submit />
              </div>
            ) : (
              <BotaoPrincipal texto="Alterar" onClick={() => {
                setMensagem("");
                setEditando(true);
              }} />
            )}
          </div>

          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <Avatar className="size-24 shrink-0 border-2 border-destaque">
              {fotoRascunho && <ImagemAvatar src={fotoRascunho} alt="Fotografia do perfil" />}
              <AlternativaAvatar className="bg-blue-100 text-principal">
                <UserRound size={40} aria-hidden="true" />
              </AlternativaAvatar>
            </Avatar>
            <div>
              <h3 className="text-2xl font-bold text-slate-800">{profissionalExemplo.nomeExibicao}</h3>
              <p className="text-slate-600">{profissionalExemplo.cargo}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <SeloCategoria categoria={profissionalExemplo.categoria} />
                <SituacaoAtendimento texto={profissionalExemplo.especialidade} />
                <SituacaoAtendimento texto={`CRM: ${profissionalExemplo.registro}`} />
              </div>
            </div>
          </div>
          {editando && <label className="mt-6 inline-flex cursor-pointer rounded-full border border-destaque px-4 py-2 text-sm font-semibold text-black focus-within:ring-2 focus-within:ring-destaque">
            Alterar Fotografia
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => {
                const arquivo = event.target.files?.[0];
                if (arquivo) {
                  if (arquivo.type.startsWith("image/")) {
                    if (fotoRascunho !== foto) liberarFoto(fotoRascunho);
                    const url = URL.createObjectURL(arquivo);
                    urlsFoto.current.add(url);
                    setFotoRascunho(url);
                    setErroFoto("");
                    setMensagem("");
                  } else {
                    setErroFoto("Selecione um arquivo de imagem.");
                  }
                }
                event.target.value = "";
              }}
            />
          </label>}
          {erroFoto && <p role="alert" className="mt-3 text-sm text-red-700">{erroFoto}</p>}
          <hr className="my-6 border-slate-200" />
          <dl className="grid gap-5 md:grid-cols-2">
            <CampoInformacao rotulo="Nome" valor={profissionalExemplo.nomeCompleto} />
            <CampoInformacao rotulo="Registro profissional" valor={`CRM ${profissionalExemplo.registro}`} />
            <CampoInformacao rotulo="Especialidade" valor={profissionalExemplo.especialidade} />
            <CampoInformacao
              rotulo="Telefone"
              valor={rascunho.telefone}
              tipo="tel"
              editando={editando}
              onChange={(telefone) => {
                setRascunho((atual) => ({ ...atual, telefone }));
                setMensagem("");
              }}
            />
            <div className="md:col-span-2">
              <CampoInformacao
                rotulo="E-mail para contato"
                valor={rascunho.email}
                tipo="email"
                editando={editando}
                onChange={(email) => {
                  setRascunho((atual) => ({ ...atual, email }));
                  setMensagem("");
                }}
              />
            </div>
          </dl>
          {mensagem && <p role="status" className="mt-3 text-sm text-slate-700">{mensagem}</p>}
        </form>
      </div>
    </div>
  );
}

export default Perfil;
