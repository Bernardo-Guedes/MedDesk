import { useState, type FormEvent } from "react";
import { UserRoundPlus } from "lucide-react";
import { useNavigate } from "react-router";
import TituloPagina from "@/components/estrutura/TituloPagina";
import { BotaoPerigo, BotaoPrincipal } from "@/components/interface/Botao";
import { mensagemDeErro } from "@/hooks/useApi";
import { pacientesService } from "@/services/pacientes";
import type { PacienteRequest } from "@/types/api";
import { mascararCpf, mascararTelefone } from "@/utils/formatos";

const camposVazios: PacienteRequest = {
  nome: "",
  cpf: "",
  dataNascimento: "",
  telefone: "",
  endereco: "",
  email: "",
};

const campo =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-700 outline-none transition-colors placeholder:text-slate-400 hover:border-destaque hover:bg-white focus:border-principal focus:ring-2 focus:ring-destaque";
const rotulo = "text-sm font-semibold text-slate-700";

function dataMaximaNascimento() {
  const ontem = new Date();
  ontem.setDate(ontem.getDate() - 1);
  return `${ontem.getFullYear()}-${String(ontem.getMonth() + 1).padStart(2, "0")}-${String(ontem.getDate()).padStart(2, "0")}`;
}

function CriarPaciente() {
  const navigate = useNavigate();
  const [formulario, setFormulario] = useState<PacienteRequest>(camposVazios);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const atualizar = (campoAtual: keyof PacienteRequest) => (valor: string) => {
    setFormulario((atual) => ({ ...atual, [campoAtual]: valor }));
  };

  const cadastrar = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErro(null);

    const cpf = formulario.cpf.replace(/\D/g, "");
    if (cpf.length !== 11) {
      setErro("O CPF deve conter 11 dígitos.");
      return;
    }

    setEnviando(true);
    try {
      const paciente = await pacientesService.criar({
        ...formulario,
        nome: formulario.nome.trim(),
        cpf,
        telefone: formulario.telefone.trim(),
        endereco: formulario.endereco.trim(),
        email: formulario.email.trim(),
      });
      navigate(`/admin/pacientes/${paciente.id}`);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div>
      <TituloPagina icone={UserRoundPlus} titulo="Cadastrar Paciente" />
      <div className="mx-auto max-w-3xl p-5 md:p-8">
        <form onSubmit={cadastrar} className="flex flex-col gap-5 rounded-2xl bg-white p-6 shadow-sm md:p-8">
          <div className="grid gap-5 md:grid-cols-2">
            <div className="flex flex-col gap-2 md:col-span-2">
              <label htmlFor="nome-paciente" className={rotulo}>Nome completo</label>
              <input
                id="nome-paciente"
                type="text"
                autoComplete="name"
                value={formulario.nome}
                onChange={(event) => atualizar("nome")(event.target.value)}
                className={campo}
                placeholder="Nome completo do paciente"
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="cpf-paciente" className={rotulo}>CPF</label>
              <input
                id="cpf-paciente"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={mascararCpf(formulario.cpf)}
                onChange={(event) => atualizar("cpf")(event.target.value.replace(/\D/g, "").slice(0, 11))}
                className={campo}
                placeholder="000.000.000-00"
                maxLength={14}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="nascimento-paciente" className={rotulo}>Data de nascimento</label>
              <input
                id="nascimento-paciente"
                type="date"
                autoComplete="bday"
                max={dataMaximaNascimento()}
                value={formulario.dataNascimento}
                onChange={(event) => atualizar("dataNascimento")(event.target.value)}
                className={campo}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="telefone-paciente" className={rotulo}>Telefone</label>
              <input
                id="telefone-paciente"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={formulario.telefone}
                onChange={(event) => atualizar("telefone")(mascararTelefone(event.target.value))}
                className={campo}
                placeholder="(31) 99999-9999"
                maxLength={15}
                pattern="\(\d{2}\) \d{4,5}-\d{4}"
                title="Informe um telefone com DDD, por exemplo (31) 99999-9999."
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <label htmlFor="email-paciente" className={rotulo}>E-mail</label>
              <input
                id="email-paciente"
                type="email"
                autoComplete="email"
                value={formulario.email}
                onChange={(event) => atualizar("email")(event.target.value)}
                className={campo}
                placeholder="nome@exemplo.com"
                required
              />
            </div>
            <div className="flex flex-col gap-2 md:col-span-2">
              <label htmlFor="endereco-paciente" className={rotulo}>Endereço</label>
              <input
                id="endereco-paciente"
                type="text"
                autoComplete="street-address"
                value={formulario.endereco}
                onChange={(event) => atualizar("endereco")(event.target.value)}
                className={campo}
                placeholder="Rua, número, bairro, cidade e estado"
                required
              />
            </div>
          </div>

          {erro && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{erro}</p>}

          <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">
            <BotaoPerigo texto="Cancelar" onClick={() => navigate("/admin/pacientes")} disabled={enviando} />
            <BotaoPrincipal texto={enviando ? "Cadastrando..." : "Cadastrar paciente"} submit disabled={enviando} />
          </div>
        </form>
      </div>
    </div>
  );
}

export default CriarPaciente;
