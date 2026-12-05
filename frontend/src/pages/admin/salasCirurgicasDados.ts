function dataDaCirurgia(dias: number) {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${data.getFullYear()}-${mes}-${dia}`;
}

// A API de procedimentos ainda não associa cirurgias a salas.
export const salasCirurgicas = [
  {
    numero: 1,
    andar: 1,
    emUso: false,
    cirurgias: [
      { id: 1, paciente: "Ricardo Lima", cirurgiao: "Dr. Augusto Faria", data: dataDaCirurgia(1), horario: "08:00" },
      { id: 2, paciente: "Sofia Almeida", cirurgiao: "Dr. Augusto Faria", data: dataDaCirurgia(2), horario: "14:00" },
    ],
  },
  {
    numero: 2,
    andar: 1,
    emUso: true,
    cirurgias: [
      { id: 3, paciente: "Carla Andrade", cirurgiao: "Dr. Augusto Faria", data: dataDaCirurgia(1), horario: "09:00" },
    ],
  },
  { numero: 3, andar: 2, emUso: false, cirurgias: [] },
];
