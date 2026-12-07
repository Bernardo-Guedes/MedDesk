package com.example.MedDesk.model;

import com.example.MedDesk.exception.ProfissionalIncompativelException;
import com.example.MedDesk.exception.RegraNegocioException;
import com.example.MedDesk.model.enums.Especialidade;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalTime;

import static org.junit.jupiter.api.Assertions.*;

class ConsultaRotinaTest {
    private final LocalDate dataEncaminhamento = LocalDate.of(2030, 6, 11);
    private final LocalTime horario = LocalTime.of(9, 0);
    private ConsultaRotina consulta;
    private ClinicoGeral clinico;
    private Especialista cardiologista;

    @BeforeEach
    void prepararConsulta() {
        Paciente paciente = new Paciente("Ana", "12345678901", LocalDate.of(1990, 5, 10),
                "31912345678", "Rua A", "ana@example.com");
        clinico = new ClinicoGeral("Paulo", "CRM-100", "31912345679", "paulo@example.com");
        cardiologista = new Especialista("Lia", "CRM-200", "31912345670", "lia@example.com", Especialidade.CARDIOLOGIA);
        consulta = new ConsultaRotina(paciente, clinico, LocalDate.of(2030, 6, 10), horario, "Revisão");
    }

    @Test
    void deveEncaminharParaEspecialistaCompativel() {
        consulta.iniciar();

        ConsultaEspecializada encaminhada = consulta.encaminhar(
                cardiologista, Especialidade.CARDIOLOGIA, dataEncaminhamento, horario);

        assertEquals(consulta, encaminhada.getConsultaOrigem());
        assertEquals(consulta.getPaciente(), encaminhada.getPaciente());
        assertEquals(cardiologista, encaminhada.getProfissionalSaude());
        assertEquals(Especialidade.CARDIOLOGIA, encaminhada.getEspecialidade());
    }

    @Test
    void deveImpedirConsultaDeRotinaComEspecialista() {
        Paciente paciente = consulta.getPaciente();

        assertThrows(ProfissionalIncompativelException.class,
                () -> new ConsultaRotina(paciente, cardiologista, dataEncaminhamento, horario, "Revisão"));
    }

    @Test
    void deveRecusarConsultaDeRotinaSemMotivo() {
        Paciente paciente = consulta.getPaciente();

        assertThrows(IllegalArgumentException.class,
                () -> new ConsultaRotina(paciente, clinico, dataEncaminhamento, horario, " "));
    }

    @Test
    void deveRegistrarObservacoesNaConsultaEspecializadaConcluida() {
        consulta.iniciar();
        ConsultaEspecializada encaminhada = consulta.encaminhar(
                cardiologista, Especialidade.CARDIOLOGIA, dataEncaminhamento, horario);
        encaminhada.iniciar();
        encaminhada.concluir();

        encaminhada.registrarObservacoes("Exame solicitado");

        assertEquals("Exame solicitado", encaminhada.getObservacoes());
    }

    @Test
    void deveImpedirEncaminhamentoParaEspecialidadeDiferente() {
        consulta.iniciar();

        assertThrows(ProfissionalIncompativelException.class,
                () -> consulta.encaminhar(cardiologista, Especialidade.NEUROLOGIA, dataEncaminhamento, horario));
    }

    @Test
    void deveImpedirEncaminhamentoParaClinicoGeral() {
        consulta.iniciar();

        assertThrows(ProfissionalIncompativelException.class,
                () -> consulta.encaminhar(clinico, Especialidade.CARDIOLOGIA, dataEncaminhamento, horario));
    }

    @Test
    void deveImpedirEncaminhamentoAntesDoAtendimento() {
        assertThrows(RegraNegocioException.class,
                () -> consulta.encaminhar(cardiologista, Especialidade.CARDIOLOGIA, dataEncaminhamento, horario));
    }
}
