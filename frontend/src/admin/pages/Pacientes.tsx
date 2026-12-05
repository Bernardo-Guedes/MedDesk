import PainelFiltros from "@/components/interface/PainelFiltros";
import ItemLista from "@/components/interface/ItemLista";
import { User } from "lucide-react";
import CampoBusca from "@/components/interface/CampoBusca";
import { useState } from "react";
import { Link } from "react-router";

function normalizarBusca(texto: string) {
  return texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

// DADOS DE EXEMPLO
const pacientes = [
  { nome: "Alice Martins", detalhes: "/admin/pacientes/1" },
  { nome: "Luiza Gomes" },
  { nome: "Mariana Costa" },
];
///////////////////////////////////////

function Pacientes() {
  const [busca, setBusca] = useState("");
  const termo = normalizarBusca(busca.trim());
  const filtrados = pacientes.filter(({ nome }) => normalizarBusca(nome).includes(termo));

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
        {filtrados.length > 0 ? filtrados.map(({ nome, detalhes }) =>
          detalhes ? (
            <Link key={nome} to={detalhes} className="block">
              <ItemLista nome={nome} />
            </Link>
          ) : (
            <ItemLista key={nome} nome={nome} />
          ),
        ) : (
          <p role="status" className="mx-10 text-slate-600">Nenhum paciente encontrado.</p>
        )}
      </div>
    </div>
  );
}

export default Pacientes;
