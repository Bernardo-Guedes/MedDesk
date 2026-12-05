import FilterPanel from "@/components/FilterPanel";
import ListItem from "@/components/ListItem";
import { User } from "lucide-react";
import SearchInput from "@/components/ui/searchInput";
import { useState } from "react";
import { Link } from "react-router";

// Pacientes de exemplo.
const pacientes = [
  { nome: "Alice Martins", detalhes: "/admin/pacientes/1" },
  { nome: "Luiza Gomes" },
  { nome: "Mariana Costa" },
];

const normalizar = (nome: string) =>
  nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function Pacientes() {
  const [busca, setBusca] = useState("");
  const termo = normalizar(busca.trim());
  const filtrados = pacientes.filter(({ nome }) => normalizar(nome).includes(termo));

  return (
    <div>
      <div className="bg-white p-5 flex gap-3 items-center text-3xl font-medium text-principal">
        <User size={40} />
        Pacientes
      </div>
      <div className="mt-8">
        <div className="mx-10">
          <FilterPanel>
            <SearchInput
              value={busca}
              onChange={setBusca}
              placeholder="Buscar por nome do paciente"
              className="w-full max-w-84"
            />
          </FilterPanel>
        </div>
        {filtrados.length > 0 ? filtrados.map(({ nome, detalhes }) =>
          detalhes ? (
            <Link key={nome} to={detalhes} className="block">
              <ListItem nome={nome} />
            </Link>
          ) : (
            <ListItem key={nome} nome={nome} />
          ),
        ) : (
          <p role="status" className="mx-10 text-slate-600">Nenhum paciente encontrado.</p>
        )}
      </div>
    </div>
  );
}

export default Pacientes;
