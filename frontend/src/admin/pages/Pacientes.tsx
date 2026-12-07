import PainelFiltros from "@/components/interface/PainelFiltros";
import ItemLista from "@/components/interface/ItemLista";
import { User } from "lucide-react";
import CampoBusca from "@/components/interface/CampoBusca";
import { Carregando, MensagemErro } from "@/components/interface/EstadoCarregamento";
import { useState } from "react";
import { Link } from "react-router";
import { useApi } from "@/hooks/useApi";
import { pacientesService } from "@/services/pacientes";
import { formatarCpf } from "@/utils/formatos";

function normalizarBusca(texto: string) {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

function Pacientes() {
  const [busca, setBusca] = useState("");
  const { dados: pacientes, carregando, erro, recarregar } = useApi(() => pacientesService.listar(), []);
  const termo = normalizarBusca(busca.trim());
  const filtrados = (pacientes ?? [])
    .filter(({ nome }) => normalizarBusca(nome).includes(termo))
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  return (
    <div>
      <div className="bg-white p-5 flex gap-3 items-center text-3xl font-medium text-principal">
        <User size={40} />
        Pacientes
      </div>
      <div className="mt-8">
        <div className="mx-10">
          <PainelFiltros>
            <CampoBusca
              value={busca}
              onChange={setBusca}
              placeholder="Buscar por nome do paciente"
              className="w-full max-w-84"
            />
          </PainelFiltros>
        </div>
        {carregando ? (
          <Carregando />
        ) : erro ? (
          <MensagemErro mensagem={erro} aoTentarNovamente={recarregar} />
        ) : filtrados.length > 0 ? filtrados.map((paciente) => (
          <Link key={paciente.id} to={`/admin/pacientes/${paciente.id}`} className="block">
            <ItemLista nome={paciente.nome} detalhes={[`CPF ${formatarCpf(paciente.cpf)}`]} />
          </Link>
        )) : (
          <p role="status" className="mx-10 text-slate-600">Nenhum paciente encontrado.</p>
        )}
      </div>
    </div>
  );
}

export default Pacientes;
