
import {
  House,
  User,
  UserShield,
  FilePlusCorner,
  BedDouble,
  ListChecks,
  CalendarDays,
  Scissors,
} from "lucide-react";

import { NavLink } from "react-router";

function Sidebar({ profissional = false }: { profissional?: boolean }) {
  const links = profissional ? [
    { to: "/profissional-saude", label: "Início", icon: House, end: true },
    { to: "/profissional-saude/agenda", label: "Agenda", icon: CalendarDays },
    { to: "/profissional-saude/perfil", label: "Perfil", icon: User },
  ] : [
    { to: "/admin", label: "Início", icon: House, end: true },
    { to: "/admin/pacientes", label: "Pacientes", icon: User },
    { to: "/admin/profissionais", label: "Profissionais", icon: UserShield },
    { to: "/admin/internacoes", label: "Quartos", icon: BedDouble },
    { to: "/admin/salas-cirurgicas", label: "Salas Cirúrgicas", icon: Scissors },
    { to: "/admin/atendimentos", label: "Atendimentos", icon: ListChecks, end: true },
    {
      to: "/admin/atendimentos/novo",
      label: "Criar Atendimento",
      icon: FilePlusCorner,
    },
  ];

  return (
    <aside className="h-full w-64 max-w-[45vw] shrink-0">
      <div className="h-full overflow-y-auto bg-superficie px-2 py-5 sm:px-5">
        <ul className="flex flex-col gap-3 text-lg font-semibold">
          {links.map(({ to, label, icon: Icon, end }) => (
            <li key={label}>
              {to ? <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-lg p-2 transition-colors sm:p-3 ${
                    isActive
                      ? "bg-blue-100 text-blue-700"
                      : "text-gray-600 hover:bg-gray-100"
                  }`
                }
              >
                <Icon size={20} className="shrink-0" />
                <span className="min-w-0 wrap-break-word">{label}</span>
              </NavLink> : (
                <span
                  aria-disabled="true"
                  title="Página ainda não disponível"
                  className="flex items-center gap-2 rounded-lg p-3 text-gray-400"
                >
                  <Icon size={20} />
                  <span>{label}</span>
                  <span className="sr-only"> (em breve)</span>
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

export default Sidebar;
