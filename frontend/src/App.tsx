import { Navigate, Route, Routes } from "react-router";
import { BedDouble, CalendarDays, FilePlusCorner, House, ListChecks, Scissors, User, UserShield } from "lucide-react";
import EstruturaPrincipal from "@/components/estrutura/EstruturaPrincipal";
import Pagina from "@/components/estrutura/Pagina";
import DashboardAdmin from "@/admin/pages/DashboardAdmin";
import Pacientes from "@/admin/pages/Pacientes";
import CriarPaciente from "@/admin/pages/CriarPaciente";
import Profissionais from "@/admin/pages/Profissionais";
import CriarProfissional from "@/admin/pages/CriarProfissional";
import Internacoes from "@/admin/pages/Internacoes";
import SalasCirurgicas, { DetalhesSalaCirurgica } from "@/admin/pages/SalasCirurgicas";
import Atendimentos from "@/admin/pages/Atendimentos";
import CriarAtendimento from "@/admin/pages/CriarAtendimento";
import DetalhesConsulta from "@/admin/pages/DetalhesConsulta";
import DetalhesPaciente from "@/admin/pages/DetalhesPaciente";
import DetalhesQuarto from "@/admin/pages/DetalhesQuarto";
import DashboardProfissional from "@/admin/pages/DashboardProfissional";
import PerfilProfissional from "@/admin/pages/Perfil";
import Agenda from "@/admin/pages/Agenda";
import EstruturaProfissional from "@/admin/pages/EstruturaProfissional";

// Identidade fixa do administrador: o backend não tem autenticação.
// O cabeçalho do profissional vem do profissional selecionado (EstruturaProfissional).
const administrador = { nome: "Ana Souza", cargo: "Secretária/Recepção" };

const menuAdmin = [
  { to: "/admin", label: "Início", icon: House, end: true },
  { to: "/admin/pacientes", label: "Pacientes", icon: User },
  { to: "/admin/profissionais", label: "Profissionais", icon: UserShield },
  { to: "/admin/internacoes", label: "Quartos", icon: BedDouble },
  { to: "/admin/salas-cirurgicas", label: "Salas Cirúrgicas", icon: Scissors },
  { to: "/admin/atendimentos", label: "Atendimentos", icon: ListChecks, end: true },
  { to: "/admin/atendimentos/novo", label: "Criar Atendimento", icon: FilePlusCorner },
];

const menuProfissional = [
  { to: "/profissional-saude", label: "Início", icon: House, end: true },
  { to: "/profissional-saude/agenda", label: "Agenda", icon: CalendarDays },
  { to: "/profissional-saude/perfil", label: "Perfil", icon: User },
];

const rotasAdmin = [
  { path: "/admin/", titulo: "Dashboard", Componente: DashboardAdmin },
  { path: "/admin/pacientes", titulo: "Pacientes", Componente: Pacientes },
  { path: "/admin/pacientes/novo", titulo: "Cadastrar Paciente", Componente: CriarPaciente },
  { path: "/admin/pacientes/:pacienteId", titulo: "Detalhes do Paciente", Componente: DetalhesPaciente },
  { path: "/admin/profissionais", titulo: "Profissionais", Componente: Profissionais },
  { path: "/admin/profissionais/novo", titulo: "Cadastrar Profissional", Componente: CriarProfissional },
  { path: "/admin/internacoes", titulo: "Quartos", Componente: Internacoes },
  { path: "/admin/salas-cirurgicas", titulo: "Salas Cirúrgicas", Componente: SalasCirurgicas },
  { path: "/admin/salas-cirurgicas/:numeroSala", titulo: "Cirurgias da Sala", Componente: DetalhesSalaCirurgica },
  { path: "/admin/internacoes/quartos/:numeroQuarto", titulo: "Detalhes do Quarto", Componente: DetalhesQuarto },
  { path: "/admin/atendimentos", titulo: "Atendimentos", Componente: Atendimentos },
  { path: "/admin/atendimentos/novo", titulo: "Novo Atendimento", Componente: CriarAtendimento },
  { path: "/admin/consultas/:consultaId", titulo: "Detalhes da Consulta", Componente: DetalhesConsulta },
];

const rotasProfissional = [
  { path: "/profissional-saude", titulo: "Dashboard", Componente: DashboardProfissional },
  { path: "/profissional-saude/perfil", titulo: "Perfil", Componente: PerfilProfissional },
  { path: "/profissional-saude/agenda", titulo: "Agenda", Componente: Agenda },
  { path: "/profissional-saude/consultas/:consultaId", titulo: "Detalhes da Consulta", Componente: DetalhesConsulta },
];

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin" replace />} />
      <Route element={<EstruturaPrincipal {...administrador} links={menuAdmin} />}>
        {rotasAdmin.map(({ path, titulo, Componente }) => (
          <Route key={path} path={path} element={<Pagina titulo={titulo}><Componente /></Pagina>} />
        ))}
      </Route>
      <Route element={<EstruturaProfissional links={menuProfissional} />}>
        {rotasProfissional.map(({ path, titulo, Componente }) => (
          <Route key={path} path={path} element={<Pagina titulo={titulo}><Componente /></Pagina>} />
        ))}
      </Route>
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}

export default App;
