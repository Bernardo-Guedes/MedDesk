import type { LucideIcon } from "lucide-react";

interface BotaoProps {
  submit?: boolean;
  texto: string;
  onClick?: () => void;
  ariaLabel?: string;
  disabled?: boolean;
  icone?: LucideIcon;
  compacto?: boolean;
}

const variantes = {
  primary: "bg-principal text-white",
  secondary: "border border-destaque text-black",
  danger: "bg-red-600 text-white hover:bg-red-700",
  neutral: "border border-slate-200 bg-white text-slate-700 hover:bg-slate-100",
  warning: "border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100",
  dangerOutline: "border border-red-200 bg-white text-red-700 hover:bg-red-50",
  success: "border border-emerald-700 bg-emerald-700 text-white hover:bg-emerald-800",
  successSoft: "border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
  info: "border border-blue-200 bg-blue-50 text-blue-800 hover:bg-blue-100",
};

export function Botao({ submit, texto, onClick, ariaLabel, disabled, icone: Icone, compacto = false, variante }: BotaoProps & { variante: keyof typeof variantes }) {
  return (
    <button
      type={submit ? "submit" : "button"}
      onClick={onClick}
      aria-label={ariaLabel}
      disabled={disabled}
      className={`${compacto ? "rounded-xl py-2.5 text-sm" : "rounded-full py-2"} inline-flex items-center justify-center gap-2 px-4 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque disabled:cursor-not-allowed disabled:opacity-60 ${variantes[variante]}`}
    >
      {Icone && <Icone size={16} aria-hidden="true" />}
      {texto}
    </button>
  );
}

export function BotaoPrincipal(props: BotaoProps) {
  return <Botao {...props} variante="primary" />;
}

export function BotaoSecundario(props: BotaoProps) {
  return <Botao {...props} variante="secondary" />;
}

export function BotaoPerigo(props: BotaoProps) {
  return <Botao {...props} variante="danger" />;
}
