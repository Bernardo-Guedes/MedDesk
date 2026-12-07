package com.example.MedDesk.service;

import com.example.MedDesk.dto.QuartoRequest;
import com.example.MedDesk.exception.RegraNegocioException;
import com.example.MedDesk.model.Paciente;
import com.example.MedDesk.model.Quarto;
import com.example.MedDesk.model.enums.SituacaoQuarto;
import com.example.MedDesk.repository.QuartoRepository;
import com.example.MedDesk.util.ControleInformacao;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class QuartoServiceTest {
    private QuartoRepository repositorio;
    private QuartoService servico;

    @BeforeEach
    void prepararQuartos() {
        repositorio = mock(QuartoRepository.class);
        servico = new QuartoService(repositorio, new ControleInformacao<>(), null);
    }

    @Test
    void deveListarSomenteQuartosDisponiveisEmOrdemDeNumero() {
        Quarto primeiro = new Quarto(101, 1, 1);
        Quarto segundo = new Quarto(102, 1, 1);
        Quarto lotado = new Quarto(103, 1, 1);
        Paciente paciente = new Paciente("Ana", "12345678901", LocalDate.of(1990, 5, 10),
                "31912345678", "Rua A", "ana@example.com");
        lotado.adicionarPaciente(paciente);
        when(repositorio.findAll()).thenReturn(List.of(segundo, lotado, primeiro));

        List<Quarto> resultado = servico.listar(SituacaoQuarto.DISPONIVEL);

        assertEquals(List.of(primeiro, segundo), resultado);
    }

    @Test
    void deveImpedirCadastroDeQuartoComNumeroDuplicado() {
        Quarto quarto = new Quarto(101, 1, 1);
        QuartoRequest pedido = new QuartoRequest(101, 2, 3);
        when(repositorio.findAll()).thenReturn(List.of(quarto));

        assertThrows(RegraNegocioException.class, () -> servico.cadastrar(pedido));
    }

    @ParameterizedTest
    @CsvSource({"DISPONIVEL, 2", "OCUPADO, 1"})
    void deveContarQuartosPorSituacao(SituacaoQuarto situacao, long quantidadeEsperada) {
        Quarto primeiroDisponivel = new Quarto(101, 1, 1);
        Quarto segundoDisponivel = new Quarto(102, 1, 1);
        Quarto lotado = new Quarto(103, 1, 1);
        Paciente paciente = new Paciente("Ana", "12345678901", LocalDate.of(1990, 5, 10),
                "31912345678", "Rua A", "ana@example.com");
        lotado.adicionarPaciente(paciente);
        when(repositorio.findAll()).thenReturn(List.of(primeiroDisponivel, segundoDisponivel, lotado));

        Map<SituacaoQuarto, Long> totais = servico.quantidadePorSituacao();

        assertEquals(quantidadeEsperada, totais.get(situacao));
    }

    @Test
    void deveContarZeroParaSituacaoSemQuartos() {
        Quarto quarto = new Quarto(101, 1, 1);
        when(repositorio.findAll()).thenReturn(List.of(quarto));

        Map<SituacaoQuarto, Long> totais = servico.quantidadePorSituacao();

        assertEquals(1L, totais.get(SituacaoQuarto.DISPONIVEL));
        assertEquals(0L, totais.get(SituacaoQuarto.OCUPADO));
    }
}
