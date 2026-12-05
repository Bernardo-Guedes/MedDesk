interface BotaoProps {
  submit?: boolean;
  texto: string;
  onClick?: () => void;
  ariaLabel?: string;
}

const variantes = {
  primary: "bg-principal text-white",
  secondary: "border border-destaque text-black",
  danger: "bg-red-600 text-white hover:bg-red-700",
};

function Botao({ submit, texto, onClick, ariaLabel, variante }: BotaoProps & { variante: keyof typeof variantes }) {
  return (
    <button
      type={submit ? "submit" : "button"}
      onClick={onClick}
      aria-label={ariaLabel}
      className={`rounded-full px-4 py-2 font-semibold ${variantes[variante]}`}
    >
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
