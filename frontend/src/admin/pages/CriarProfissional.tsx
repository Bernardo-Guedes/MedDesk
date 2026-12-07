import { useState, type FormEvent } from "react";
import { UserRoundPlus } from "lucide-react";
import { useNavigate } from "react-router";
import TituloPagina from "@/components/estrutura/TituloPagina";
import { BotaoPerigo, BotaoPrincipal } from "@/components/interface/Botao";
import SeletorFiltro from "@/components/interface/SeletorFiltro";
import SeletorOpcoes from "@/components/interface/SeletorOpcoes";
import { mensagemDeErro } from "@/hooks/useApi";
import { profissionaisService } from "@/services/profissionais";
import type { Categoria, Especialidade, ProfissionalRequest } from "@/types/api";
import { mascararTelefone } from "@/utils/formatos";
import { rotuloCategoria, rotuloEspecialidade } from "@/utils/rotulos";

const categorias: Categoria[] = ["CLINICO_GERAL", "ESPECIALISTA", "CIRURGIAO"];
const especialidades: Especialidade[] = ["CARDIOLOGIA", "NEUROLOGIA", "ORTOPEDIA"];
const campo =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-700 outline-none transition-colors placeholder:text-slate-400 hover:border-destaque hover:bg-white focus:border-principal focus:ring-2 focus:ring-destaque";
const rotulo = "text-sm font-semibold text-slate-700";

function CriarProfissional() {
  const navigate = useNavigate();
  const [categoria, setCategoria] = useState<Categoria | "">("");
  const [nome, setNome] = useState("");
  const [registro, setRegistro] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [especialidade, setEspecialidade] = useState("");
  const [atuacaoCirurgica, setAtuacaoCirurgica] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const cadastrar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErro(null);

    if (!categoria) {
      setErro("Selecione a categoria do profissional.");
      return;
    }

    const especialidadeSelecionada = especialidades.find((opcao) => opcao === especialidade);
    if (categoria === "ESPECIALISTA" && !especialidadeSelecionada) {
      setErro("Selecione a especialidade do profissional.");
      return;
    }
    if (categoria === "CIRURGIAO" && !atuacaoCirurgica.trim()) {
      setErro("Informe a atuação cirúrgica.");
      return;
    }
    if (!nome.trim() || !registro.trim() || !email.trim()) {
      setErro("Preencha todos os campos obrigatórios.");
      return;
    }

    const pedido: ProfissionalRequest = {
      categoria,
      nome: nome.trim(),
      registroProfissional: registro.trim(),
      telefone: telefone.trim(),
      email: email.trim(),
      ...(categoria === "ESPECIALISTA" && especialidadeSelecionada ? { especialidade: especialidadeSelecionada } : {}),
      ...(categoria === "CIRURGIAO" ? { atuacaoCirurgica: atuacaoCirurgica.trim() } : {}),
    };

    setEnviando(true);
    try {
      await profissionaisService.criar(pedido);
      navigate("/admin/profissionais", { state: { profissionalCadastrado: true } });
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div>
      <TituloPagina icone={UserRoundPlus} titulo="Cadastrar Profissional" />
      <div className="mx-auto max-w-3xl p-5 md:p-8">
        <form onSubmit={cadastrar} className="flex flex-col gap-5 rounded-2xl bg-white p-6 shadow-sm md:p-8">
          <SeletorOpcoes
            nome="categoria-profissional"
            rotulo="Categoria"
            valor={categoria}
            onChange={setCategoria}
            opcoes={categorias.map((valor) => ({ valor, texto: rotuloCategoria[valor] }))}
          />

          <div className="grid gap-5 md:grid-cols-2">
            <div className="flex flex-col gap-2 md:col-span-2">
              <label htmlFor="nome-profissional" className={rotulo}>Nome completo</label>
              <input id="nome-profissional" type="text" autoComplete="name" value={nome}
                onChange={(event) => setNome(event.target.value)} className={campo}
                placeholder="Nome completo do profissional" required />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="registro-profissional" className={rotulo}>Registro profissional</label>
              <input id="registro-profissional" type="text" value={registro}
                onChange={(event) => setRegistro(event.target.value)} className={campo}
                placeholder="Ex: CRM-MG 12345" required />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="telefone-profissional" className={rotulo}>Telefone</label>
              <input id="telefone-profissional" type="tel" inputMode="tel" autoComplete="tel" value={telefone}
                onChange={(event) => setTelefone(mascararTelefone(event.target.value))} className={campo}
                placeholder="(31) 99999-9999" maxLength={15} pattern="\(\d{2}\) \d{4,5}-\d{4}"
                title="Informe um telefone com DDD, por exemplo (31) 99999-9999." required />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="email-profissional" className={rotulo}>E-mail</label>
              <input id="email-profissional" type="email" autoComplete="email" value={email}
                onChange={(event) => setEmail(event.target.value)} className={campo}
                placeholder="nome@exemplo.com" required />
            </div>
            {categoria === "ESPECIALISTA" && (
              <SeletorFiltro
                id="especialidade-profissional"
                rotulo="Especialidade"
                valor={especialidade}
                onChange={setEspecialidade}
                opcoes={[
                  { valor: "", texto: "Selecione a especialidade" },
                  ...especialidades.map((valor) => ({ valor, texto: rotuloEspecialidade[valor] })),
                ]}
              />
            )}
            {categoria === "CIRURGIAO" && (
              <div className="flex flex-col gap-2">
                <label htmlFor="atuacao-cirurgica" className={rotulo}>Atuação cirúrgica</label>
                <input id="atuacao-cirurgica" type="text" value={atuacaoCirurgica}
                  onChange={(event) => setAtuacaoCirurgica(event.target.value)} className={campo}
                  placeholder="Ex: Cirurgia geral" required />
              </div>
            )}
          </div>

          {erro && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{erro}</p>}

          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">
            <BotaoPerigo texto="Cancelar" onClick={() => navigate("/admin/profissionais")} disabled={enviando} />
            <BotaoPrincipal texto={enviando ? "Cadastrando..." : "Cadastrar profissional"} submit disabled={enviando} />
          </div>
        </form>
      </div>
    </div>
  );
}

export default CriarProfissional;
