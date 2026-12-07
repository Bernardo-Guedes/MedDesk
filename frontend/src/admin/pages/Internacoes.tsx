import { useState } from "react";
import { BedDouble, DoorOpen, UsersRound } from "lucide-react";
import { CartaoQuarto } from "@/components/cartoes/CartaoQuarto";
import CartaoIndicador from "@/components/cartoes/CartaoIndicador";
import PainelFiltros from "@/components/interface/PainelFiltros";
import TituloPagina from "@/components/estrutura/TituloPagina";
import SeletorFiltro from "@/components/interface/SeletorFiltro";
import { Carregando, MensagemErro } from "@/components/interface/EstadoCarregamento";
import { useApi } from "@/hooks/useApi";
import { quartosService } from "@/services/quartos";

function Internacoes() {
  const [status, setStatus] = useState("");
  const { dados, carregando, erro, recarregar } = useApi(() => quartosService.listar(), []);
  const quartos = [...(dados ?? [])].sort((a, b) => a.numeroIdentificacao - b.numeroIdentificacao);

  // situacaoAtual é a fonte da verdade (mesmo critério do dashboard)
  const resumo = {
    total: String(quartos.length),
    disponiveis: String(quartos.filter((q) => q.situacaoAtual === "DISPONIVEL").length),
    internados: String(quartos.reduce((soma, q) => soma + q.pacientes.length, 0)),
  };
  const quartosFiltrados = quartos.filter((quarto) => !status || quarto.situacaoAtual === status);

  return (
    <div>
      <TituloPagina icone={BedDouble} titulo="Quartos" />
      {carregando ? (
        <Carregando />
      ) : erro ? (
        <MensagemErro mensagem={erro} aoTentarNovamente={recarregar} />
      ) : (
        <div className="mx-5 my-8 md:mx-8">
          <div className="-mx-2 mb-5 overflow-x-auto px-2 pb-3">
            <div className="grid grid-cols-[repeat(3,minmax(10rem,1fr))] gap-3">
              <CartaoIndicador titulo="Número de quartos" numero={resumo.total} icone={BedDouble} compacto />
              <CartaoIndicador titulo="Quartos disponíveis" numero={resumo.disponiveis} icone={DoorOpen} variante="disponivel" compacto />
              <CartaoIndicador titulo="Pacientes internados" numero={resumo.internados} icone={UsersRound} compacto />
            </div>
          </div>
          <section aria-labelledby="ocupacao-quartos">
            <PainelFiltros>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 id="ocupacao-quartos" className="text-xl font-semibold text-principal">Ocupação dos quartos</h2>
                <SeletorFiltro
                  id="filtro-status-quarto"
                  rotulo="Situação do quarto"
                  valor={status}
                  onChange={setStatus}
                  opcoes={[
                    { valor: "", texto: "Todos os quartos" },
                    { valor: "DISPONIVEL", texto: "Disponíveis" },
                    { valor: "OCUPADO", texto: "Ocupados (lotados)" },
                  ]}
                />
              </div>
            </PainelFiltros>
            {quartosFiltrados.length ? (
              <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {quartosFiltrados.map((quarto) => (
                  <li key={quarto.numeroIdentificacao}>
                    <CartaoQuarto
                      numero={quarto.numeroIdentificacao}
                      andar={quarto.andar}
                      leitosOcupados={quarto.pacientes.length}
                      leitosExistentes={quarto.capacidadeMaximaPacientes}
                      situacao={quarto.situacaoAtual}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <p role="status" className="rounded-xl bg-white p-5 text-slate-600">
                Nenhum quarto encontrado para a situação selecionada.
              </p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default Internacoes;
