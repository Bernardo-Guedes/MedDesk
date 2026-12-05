import { ChartColumn } from "lucide-react";

interface CartaoGraficoProps {
  numSeg: number;
  numTer: number;
  numQua: number;
  numQui: number;
  numSex: number;
  larguraTotal?: boolean;
}

function CartaoGrafico({ numSeg, numTer, numQua, numQui, numSex, larguraTotal = false }: CartaoGraficoProps) {
  const dados = [
    { dia: "Seg", valor: numSeg },
    { dia: "Ter", valor: numTer },
    { dia: "Qua", valor: numQua },
    { dia: "Qui", valor: numQui },
    { dia: "Sex", valor: numSex },
  ];

  const maiorValor = Math.max(...dados.map((item) => item.valor), 1);

  return (
    <div className={`mt-8 flex flex-col gap-5 rounded-2xl bg-white px-5 pb-8 pt-5 shadow-md shadow-slate-900/10 sm:px-8 ${larguraTotal ? "mx-5 md:mx-8" : "max-w-155 ms-8"}`}>
      <h2 className="flex items-center gap-3 text-xl font-semibold text-principal">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-100">
          <ChartColumn size={22} aria-hidden="true" />
        </span>
        Demanda da semana
      </h2>
      <div className="flex items-end justify-around gap-4 h-60 border-b border-gray-300 pb-4">
        {dados.map((item) => {
          const altura = (item.valor / maiorValor) * 100;

          return (
            <div
              key={item.dia}
              className="flex flex-col items-center justify-end gap-4 h-full flex-1"
            >
              <div
                className="group relative w-full flex justify-center"
                style={{ height: `${altura}%` }}
              >
                {/* Número animado */}
                <span className="absolute -top-2 text-sm font-semibold text-black opacity-0 -translate-y-1 transition-all duration-300 ease-out group-hover:opacity-100 group-hover:-translate-y-5">
                  {item.valor}
                </span>

                {/* Barra */}
                <div
                  className="w-full max-w-15 h-full bg-principal hover:bg-blue-500 rounded-t-lg transition-colors duration-200"
                  title={`${item.valor} demandas`}
                />
              </div>

              {/* Dia da semana */}
              <span className="text-sm font-semibold text-gray-700">
                {item.dia}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default CartaoGrafico;
