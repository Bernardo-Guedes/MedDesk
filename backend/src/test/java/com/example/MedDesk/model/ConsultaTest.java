package com.example.MedDesk.model;

import com.example.MedDesk.exception.RegraNegocioException;
import com.example.MedDesk.model.enums.StatusConsulta;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalTime;

import static org.junit.jupiter.api.Assertions.*;

class ConsultaTest {
    private Consulta consulta;

    @BeforeEach
    void prepararConsulta() {
        Paciente paciente = new Paciente("Ana", "12345678901", LocalDate.of(1990, 5, 10),
                "31912345678", "Rua A", "ana@example.com");
        ClinicoGeral clinico = new ClinicoGeral("Paulo", "CRM-100", "31912345679", "paulo@example.com");
        consulta = new ConsultaRotina(paciente, clinico, LocalDate.of(2030, 6, 10), LocalTime.of(9, 0), "Revisão");
    }

    @Test
    void deveConfirmarConsultaAgendada() {
        consulta.confirmar();

        assertEquals(StatusConsulta.CONFIRMADA, consulta.getStatusConsulta());
    }

    @Test
    void deveConcluirConsultaEmAtendimento() {
        consulta.iniciar();

        consulta.concluir();

        assertEquals(StatusConsulta.CONCLUIDA, consulta.getStatusConsulta());
    }

    @Test
    void deveImpedirConclusaoAntesDoInicio() {
        assertThrows(RegraNegocioException.class, consulta::concluir);

        assertEquals(StatusConsulta.AGENDADA, consulta.getStatusConsulta());
    }

    @Test
    void deveReagendarConsultaCancelada() {
        consulta.cancelar();
        LocalDate novaData = LocalDate.of(2030, 6, 11);
        LocalTime novoHorario = LocalTime.of(10, 30);

        consulta.reagendar(novaData, novoHorario);

        assertEquals(novaData, consulta.getData());
        assertEquals(novoHorario, consulta.getHorario());
        assertEquals(StatusConsulta.AGENDADA, consulta.getStatusConsulta());
    }

    @Test
    void deveImpedirReagendamentoDeConsultaConcluida() {
        consulta.iniciar();
        consulta.concluir();
        LocalDate novaData = LocalDate.of(2030, 6, 11);
        LocalTime novoHorario = LocalTime.of(10, 0);

        assertThrows(RegraNegocioException.class, () -> consulta.reagendar(novaData, novoHorario));

        assertEquals(StatusConsulta.CONCLUIDA, consulta.getStatusConsulta());
    }

    @Test
    void deveImpedirConclusaoDeConsultaCancelada() {
        consulta.cancelar();

        assertThrows(RegraNegocioException.class, consulta::concluir);

        assertEquals(StatusConsulta.CANCELADA, consulta.getStatusConsulta());
    }

    @Test
    void deveRegistrarObservacoesNaConsultaDeRotinaConcluida() {
        consulta.iniciar();
        consulta.concluir();

        consulta.registrarObservacoes("  Retorno em 30 dias  ");

        assertEquals("Retorno em 30 dias", consulta.getObservacoes());
    }

    @Test
    void deveImpedirRegistroDeObservacoesEmConsultaAindaAgendada() {
        assertThrows(RegraNegocioException.class, () -> consulta.registrarObservacoes("Retorno em 30 dias"));

        assertNull(consulta.getObservacoes());
    }

    @Test
    void deveLiberarHorarioQuandoPacienteNaoComparecer() {
        consulta.informarAusencia();

        assertEquals(StatusConsulta.NAO_COMPARECEU, consulta.getStatusConsulta());
        assertFalse(consulta.ocupaAgenda());
    }
}
