package com.example.MedDesk.model;

import com.example.MedDesk.exception.QuartoSemVagasException;
import com.example.MedDesk.exception.RegraNegocioException;
import com.example.MedDesk.model.enums.SituacaoQuarto;
import com.example.MedDesk.model.enums.StatusInternacao;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class InternacaoTest {
    private Paciente paciente;
    private ClinicoGeral clinico;
    private Quarto quarto;
    private LocalDate altaPrevista;

    @BeforeEach
    void prepararInternacao() {
        paciente = criarPaciente("Ana", "12345678901");
        clinico = new ClinicoGeral("Paulo", "CRM-100", "31912345679", "paulo@example.com");
        quarto = new Quarto(101, 1, 1);
        altaPrevista = LocalDate.now().plusDays(2);
    }

    @Test
    void deveOcuparUltimaVagaAoInternarPaciente() {
        Internacao internacao = new Internacao(paciente, clinico, quarto, altaPrevista);

        assertTrue(internacao.isAtiva());
        assertEquals(List.of(paciente), quarto.getPacientes());
        assertEquals(0, quarto.quantidadeDisponivel());
        assertEquals(SituacaoQuarto.OCUPADO, quarto.getSituacaoAtual());
    }

    @Test
    void deveImpedirInternacaoQuandoQuartoEstiverLotado() {
        new Internacao(paciente, clinico, quarto, altaPrevista);
        Paciente outraPaciente = criarPaciente("Bia", "12345678902");

        assertThrows(QuartoSemVagasException.class,
                () -> new Internacao(outraPaciente, clinico, quarto, altaPrevista));

        assertEquals(List.of(paciente), quarto.getPacientes());
    }

    @Test
    void deveLiberarVagaAposAltaDoPaciente() {
        Internacao internacao = new Internacao(paciente, clinico, quarto, altaPrevista);

        internacao.registrarAlta();

        assertEquals(StatusInternacao.ALTA.name(), internacao.getSituacao());
        assertFalse(quarto.contemPaciente(paciente));
        assertTrue(quarto.possuiVagas());
        assertEquals(SituacaoQuarto.DISPONIVEL, quarto.getSituacaoAtual());
    }

    @Test
    void deveRecusarSegundaAltaDaMesmaInternacao() {
        Internacao internacao = new Internacao(paciente, clinico, quarto, altaPrevista);
        internacao.registrarAlta();

        assertThrows(RegraNegocioException.class, internacao::registrarAlta);
    }

    @Test
    void deveImpedirAltaPrevistaAnteriorAEntrada() {
        LocalDate dataPassada = LocalDate.of(2000, 1, 1);

        assertThrows(RegraNegocioException.class, () -> new Internacao(paciente, clinico, quarto, dataPassada));

        assertTrue(quarto.possuiVagas());
    }

    private Paciente criarPaciente(String nome, String cpf) {
        return new Paciente(nome, cpf, LocalDate.of(1990, 5, 10),
                "31912345678", "Rua A", "paciente@example.com");
    }
}
