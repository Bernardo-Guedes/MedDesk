import { Combobox } from "@base-ui/react/combobox";
import { Check, ChevronDown, LoaderCircle } from "lucide-react";

interface SeletorBuscaProps {
  id: string;
  rotulo: string;
  valor: string;
  onChange: (valor: string) => void;
  opcoes: string[];
  placeholder: string;
  mensagemVazia: string;
  carregando?: boolean;
  required?: boolean;
  disabled?: boolean;
}

function SeletorBusca({
  id,
  rotulo,
  valor,
  onChange,
  opcoes,
  placeholder,
  mensagemVazia,
  carregando = false,
  required = false,
  disabled = false,
}: SeletorBuscaProps) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-semibold text-slate-700">{rotulo}</label>
      <Combobox.Root
        items={opcoes}
        value={opcoes.includes(valor) ? valor : null}
        inputValue={valor}
        onValueChange={(novoValor) => {
          if (novoValor !== null) onChange(novoValor);
        }}
        onInputValueChange={onChange}
        openOnInputClick
        autoHighlight
      >
        <Combobox.InputGroup className="relative">
          <Combobox.Input
            id={id}
            placeholder={placeholder}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 pr-11 text-base text-slate-700 outline-none transition-colors hover:border-destaque hover:bg-white focus:border-principal focus:ring-2 focus:ring-destaque disabled:cursor-not-allowed disabled:opacity-60"
            required={required}
            disabled={disabled}
          />
          {carregando ? (
            <span role="status" aria-label={`Carregando ${rotulo.toLowerCase()}`} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-principal">
              <LoaderCircle size={18} aria-hidden="true" className="animate-spin" />
            </span>
          ) : (
            <Combobox.Trigger
              aria-label={`Mostrar opções de ${rotulo.toLowerCase()}`}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-principal outline-none hover:bg-blue-50 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-destaque disabled:cursor-not-allowed"
              disabled={disabled}
            >
              <ChevronDown size={18} aria-hidden="true" />
            </Combobox.Trigger>
          )}
        </Combobox.InputGroup>
        <Combobox.Portal>
          <Combobox.Positioner sideOffset={6} className="z-50">
            <Combobox.Popup className="min-w-[var(--anchor-width)] max-h-[var(--available-height)] overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg outline-none">
              <Combobox.List>
                {opcoes.map((opcao, index) => (
                  <Combobox.Item
                    key={opcao}
                    value={opcao}
                    index={index}
                    className="flex cursor-pointer items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-sm text-slate-700 outline-none data-[highlighted]:bg-blue-50 data-[highlighted]:text-blue-800 data-[selected]:font-semibold"
                  >
                    <span>{opcao}</span>
                    <Combobox.ItemIndicator>
                      <Check size={16} aria-hidden="true" className="text-principal" />
                    </Combobox.ItemIndicator>
                  </Combobox.Item>
                ))}
              </Combobox.List>
              <Combobox.Empty className="px-3 py-2.5 text-sm text-slate-500">
                {mensagemVazia}
              </Combobox.Empty>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    </div>
  );
}

export default SeletorBusca;
