package com.example.MedDesk.model;

import com.example.MedDesk.exception.ProfissionalIncompativelException;
import com.example.MedDesk.exception.RegraNegocioException;
import com.example.MedDesk.model.enums.StatusProcedimentoCirurgico;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalTime;

import static org.junit.jupiter.api.Assertions.*;

class ProcedimentoCirurgicoTest {
    private final LocalDate data = LocalDate.of(2030, 6, 10);
    private final LocalTime horario = LocalTime.of(9, 0);
    private Paciente paciente;
    private Cirurgiao cirurgiao;
    private SalaCirurgica sala;

    @BeforeEach
    void prepararCirurgia() {
        paciente = new Paciente("Ana", "12345678901", LocalDate.of(1990, 5, 10),
                "31912345678", "Rua A", "ana@example.com");
        cirurgiao = new Cirurgiao("Paulo", "CRM-100", "31912345679", "paulo@example.com", "Cirurgia geral");
        sala = new SalaCirurgica(1, 1);
    }

    @Test
    void deveImpedirCirurgiaComProfissionalQueNaoSejaCirurgiao() {
        ClinicoGeral clinico = new ClinicoGeral("Lia", "CRM-200", "31912345670", "lia@example.com");

        assertThrows(ProfissionalIncompativelException.class,
                () -> new ProcedimentoCirurgico(paciente, clinico, sala, data, horario, 60, "Apendicectomia", "Geral"));
    }

    @Test
    void deveRecusarCirurgiaComDuracaoZero() {
        assertThrows(IllegalArgumentException.class,
                () -> new ProcedimentoCirurgico(paciente, cirurgiao, sala, data, horario, 0, "Apendicectomia", "Geral"));
    }

    @Test
    void deveImpedirConclusaoDeCirurgiaAindaAgendada() {
        ProcedimentoCirurgico cirurgia = criarCirurgia();

        assertThrows(RegraNegocioException.class, cirurgia::concluir);

        assertEquals(StatusProcedimentoCirurgico.AGENDADO, cirurgia.getStatusProcedimentoCirurgico());
    }

    @Test
    void deveRegistrarInicioEfetivoSemAlterarAAgendaDaCirurgia() {
        ProcedimentoCirurgico cirurgia = criarCirurgia();
        cirurgia.iniciar();
        LocalDate dataEfetiva = data.plusDays(1);
        LocalTime horarioEfetivo = LocalTime.of(10, 15);

        cirurgia.registrarInicioEfetivo(dataEfetiva, horarioEfetivo);

        assertEquals(dataEfetiva, cirurgia.getDataEfetiva());
        assertEquals(horarioEfetivo, cirurgia.getHorarioEfetivo());
        assertEquals(data, cirurgia.getData());
        assertEquals(horario, cirurgia.getHorario());
        assertEquals(StatusProcedimentoCirurgico.EM_ANDAMENTO, cirurgia.getStatusProcedimentoCirurgico());
    }

    @Test
    void deveImpedirRegistroDeInicioEfetivoDeCirurgiaAgendada() {
        ProcedimentoCirurgico cirurgia = criarCirurgia();

        assertThrows(RegraNegocioException.class, () -> cirurgia.registrarInicioEfetivo(data, horario));

        assertNull(cirurgia.getDataEfetiva());
        assertNull(cirurgia.getHorarioEfetivo());
    }

    @Test
    void deveImpedirObservacaoPreOperatoriaComCirurgiaEmAndamento() {
        ProcedimentoCirurgico cirurgia = criarCirurgia();
        cirurgia.iniciar();

        assertThrows(RegraNegocioException.class, () -> cirurgia.registrarObservacaoPre("Jejum confirmado"));
    }

    @Test
    void deveImpedirObservacaoPosOperatoriaAntesDaConclusao() {
        ProcedimentoCirurgico cirurgia = criarCirurgia();
        cirurgia.iniciar();

        assertThrows(RegraNegocioException.class, () -> cirurgia.registrarObservacaoPos("Sem intercorrências"));
    }

    @Test
    void deveRegistrarObservacaoPosOperatoriaSemSobrescreverAPreOperatoria() {
        ProcedimentoCirurgico cirurgia = criarCirurgia();
        cirurgia.registrarObservacaoPre("Jejum confirmado");
        cirurgia.iniciar();
        cirurgia.concluir();

        cirurgia.registrarObservacaoPos("Sem intercorrências");

        assertAll(
                () -> assertEquals("Sem intercorrências", cirurgia.getObservacoesPosOperatorias()),
                () -> assertEquals("Jejum confirmado", cirurgia.getObservacoesPreOperatorias()));
    }

    private ProcedimentoCirurgico criarCirurgia() {
        return new ProcedimentoCirurgico(paciente, cirurgiao, sala, data, horario, 60, "Apendicectomia", "Geral");
    }
}
