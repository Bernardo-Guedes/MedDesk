package com.example.MedDesk.model;

import com.example.MedDesk.exception.RegraNegocioException;
import com.example.MedDesk.model.enums.SituacaoQuarto;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

class QuartoTest {
    @Test
    void deveManterQuartoDisponivelEnquantoHouverVaga() {
        Quarto quarto = new Quarto(101, 1, 2);
        Paciente paciente = criarPaciente("Ana", "12345678901");

        quarto.adicionarPaciente(paciente);

        assertTrue(quarto.contemPaciente(paciente));
        assertEquals(1, quarto.quantidadeDisponivel());
        assertEquals(SituacaoQuarto.DISPONIVEL, quarto.getSituacaoAtual());
    }

    @Test
    void deveRecusarCapacidadeZero() {
        assertThrows(IllegalArgumentException.class, () -> new Quarto(101, 1, 0));
    }

    @Test
    void deveImpedirPacienteDuplicadoMesmoComVaga() {
        Quarto quarto = new Quarto(101, 1, 2);
        Paciente paciente = criarPaciente("Ana", "12345678901");
        quarto.adicionarPaciente(paciente);

        assertThrows(RegraNegocioException.class, () -> quarto.adicionarPaciente(paciente));

        assertEquals(1, quarto.quantidadeDisponivel());
    }

    @Test
    void deveImpedirReducaoDaCapacidadeAbaixoDaOcupacao() {
        Quarto quarto = new Quarto(101, 1, 3);
        quarto.adicionarPaciente(criarPaciente("Ana", "12345678901"));
        quarto.adicionarPaciente(criarPaciente("Bia", "12345678902"));

        assertThrows(RegraNegocioException.class, () -> quarto.setCapacidadeMaximaPacientes(1));

        assertEquals(1, quarto.quantidadeDisponivel());
    }

    private Paciente criarPaciente(String nome, String cpf) {
        return new Paciente(nome, cpf, LocalDate.of(1990, 5, 10),
                "31912345678", "Rua A", "paciente@example.com");
    }
}
