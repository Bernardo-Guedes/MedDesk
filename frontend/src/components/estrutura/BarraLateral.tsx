import type { LucideIcon } from "lucide-react";
import { NavLink } from "react-router";

export interface LinkNavegacao {
  to: string;
  label: string;
  icon: LucideIcon;
  end?: boolean;
}

function BarraLateral({ links }: { links: readonly LinkNavegacao[] }) {
  return (
    <aside className="h-full w-64 max-w-[45vw] shrink-0">
      <div className="h-full overflow-y-auto bg-superficie px-2 py-5 sm:px-5">
        <ul className="flex flex-col gap-3 text-lg font-semibold">
          {links.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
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
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

export default BarraLateral;
