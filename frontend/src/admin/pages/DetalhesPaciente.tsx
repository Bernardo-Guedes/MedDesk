import { useState } from "react";
import { UserRound } from "lucide-react";
import { useNavigate } from "react-router";
import HistoricoPaciente from "@/components/pacientes/HistoricoPaciente";
import TituloPagina from "@/components/estrutura/TituloPagina";
import CabecalhoPaciente from "@/components/pacientes/CabecalhoPaciente";
import CampoInformacao from "@/components/interface/CampoInformacao";
import { BotaoPerigo, BotaoPrincipal } from "@/components/interface/Botao";

// DADOS DE EXEMPLO
const identificacaoExemplo = {
  nome: "Alice Martins",
  iniciais: "AM",
  idade: "7 anos",
  status: "Internado",
  statusAtendimento: "emAndamento",
} as const;

const dadosIniciais = {
  cpf: "234.567.890-11",
  nascimento: "12/03/2019",
  telefone: "+55 (31) 99777-1122",
  email: "familia.martins@email.com",
  endereco: "Av. Afonso Pena, 456 - Centro, Belo Horizonte - MG",
};
///////////////////////////////////////

type DadosPaciente = typeof dadosIniciais;

function DetalhesPaciente() {
  const [dados, setDados] = useState<DadosPaciente>(dadosIniciais);
  const [rascunho, setRascunho] = useState<DadosPaciente>(dadosIniciais);
  const [editando, setEditando] = useState(false);
  const navigate = useNavigate();

  const iniciarEdicao = () => {
    setRascunho(dados);
    setEditando(true);
  };

  const salvar = () => {
    setDados(rascunho);
    setEditando(false);
  };

  const atualizar = (campo: keyof DadosPaciente) => (valor: string) =>
    setRascunho((atual) => ({ ...atual, [campo]: valor }));

  const valores = editando ? rascunho : dados;

  return (
    <div>
      <TituloPagina icone={UserRound} titulo="Detalhes do Paciente" />

      <div className="mx-auto flex max-w-5xl flex-col gap-8 p-5 md:p-8">
        <div>
          <BotaoPrincipal
            texto="Voltar"
            onClick={() => navigate("/admin/pacientes")}
          />
        </div>
        <section className="rounded-2xl bg-white p-6 shadow-sm md:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-principal">
              Informações do Paciente
            </h2>
            {editando ? (
              <div className="flex gap-3">
                <BotaoPerigo
                  texto="Cancelar"
                  onClick={() => setEditando(false)}
                />
                <BotaoPrincipal texto="Salvar" onClick={salvar} />
              </div>
            ) : (
              <BotaoPrincipal texto="Editar dados" onClick={iniciarEdicao} />
            )}
          </div>

          <CabecalhoPaciente {...identificacaoExemplo} />

          <hr className="my-6 border-slate-200" />

          <dl className="grid gap-5 md:grid-cols-2">
            <CampoInformacao
              rotulo="CPF"
              valor={valores.cpf}
              editando={editando}
              onChange={atualizar("cpf")}
            />
            <CampoInformacao
              rotulo="Data de Nascimento"
              valor={valores.nascimento}
              editando={editando}
              onChange={atualizar("nascimento")}
            />
            <CampoInformacao
              rotulo="Telefone"
              valor={valores.telefone}
              editando={editando}
              onChange={atualizar("telefone")}
            />
            <CampoInformacao
              rotulo="E-mail para contato"
              valor={valores.email}
              editando={editando}
              onChange={atualizar("email")}
            />
            <div className="md:col-span-2">
              <CampoInformacao
                rotulo="Endereço"
                valor={valores.endereco}
                editando={editando}
                onChange={atualizar("endereco")}
              />
            </div>
          </dl>
        </section>

        <HistoricoPaciente />
      </div>
    </div>
  );
}

export default DetalhesPaciente;
