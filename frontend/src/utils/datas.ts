const doisDigitos = (n: number) => String(n).padStart(2, "0");
const isoLocal = (x: Date) => `${x.getFullYear()}-${doisDigitos(x.getMonth() + 1)}-${doisDigitos(x.getDate())}`;

// "2026-12-07" -> "07/12/2026"
export const formatarData = (iso?: string | null) =>
  iso ? iso.split("-").reverse().join("/") : "";

// "07/12/2026" -> "2026-12-07" (para campos de texto digitados pelo usuário)
export const paraIso = (br: string) => br.split("/").reverse().join("-");

// "14:30:00" -> "14:30"
export const formatarHora = (h?: string | null) => (h ? h.slice(0, 5) : "");

// Data local de hoje em ISO, sem problema de fuso (NÃO use toISOString())
export const hojeIso = () => isoLocal(new Date());

export const calcularIdade = (nascimentoIso: string) => {
  const [a, m, d] = nascimentoIso.split("-").map(Number);
  const hoje = new Date();
  let idade = hoje.getFullYear() - a;
  if (hoje.getMonth() + 1 < m || (hoje.getMonth() + 1 === m && hoje.getDate() < d)) idade--;
  return idade;
};

// Segunda e sexta-feira da semana de uma data (para os gráficos semanais)
export const semanaDe = (base = new Date()) => {
  const seg = new Date(base); seg.setDate(base.getDate() - ((base.getDay() + 6) % 7));
  const sex = new Date(seg); sex.setDate(seg.getDate() + 4);
  return { inicio: isoLocal(seg), fim: isoLocal(sex) };
};

// Primeiro e último dia do mês de hoje, em ISO
export const mesAtual = () => {
  const hoje = hojeIso();
  const d = new Date();
  const ultimo = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  return { inicio: `${hoje.slice(0, 7)}-01`, fim: `${hoje.slice(0, 7)}-${doisDigitos(ultimo)}` };
};

// Conta os itens por dia útil (Seg–Sex) da semana atual, agrupando pela string ISO da data
export const demandaSemanal = (datas: string[]) => {
  const { inicio } = semanaDe();
  const [a, m, d] = inicio.split("-").map(Number);
  const dias = Array.from({ length: 5 }, (_, i) => isoLocal(new Date(a, m - 1, d + i)));
  const contar = (dia: string) => datas.filter((x) => x === dia).length;
  return { numSeg: contar(dias[0]), numTer: contar(dias[1]), numQua: contar(dias[2]), numQui: contar(dias[3]), numSex: contar(dias[4]) };
};
