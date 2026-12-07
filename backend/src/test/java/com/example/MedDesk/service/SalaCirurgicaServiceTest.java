package com.example.MedDesk.service;

import com.example.MedDesk.model.Cirurgiao;
import com.example.MedDesk.model.Paciente;
import com.example.MedDesk.model.ProcedimentoCirurgico;
import com.example.MedDesk.model.SalaCirurgica;
import com.example.MedDesk.repository.AtendimentoRepository;
import com.example.MedDesk.repository.SalaCirurgicaRepository;
import com.example.MedDesk.util.ControleInformacao;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class SalaCirurgicaServiceTest {
    private final LocalDate data = LocalDate.of(2030, 6, 10);
    private final LocalTime horario = LocalTime.of(9, 0);
    private SalaCirurgicaRepository repositorio;
    private AtendimentoRepository repositorioAtendimentos;
    private SalaCirurgicaService servico;

    @BeforeEach
    void prepararSalas() {
        repositorio = mock(SalaCirurgicaRepository.class);
        repositorioAtendimentos = mock(AtendimentoRepository.class);
        AtendimentoService atendimentos = new AtendimentoService(repositorioAtendimentos, new ControleInformacao<>(),
                null, null);
        servico = new SalaCirurgicaService(repositorio, new ControleInformacao<>(), atendimentos);
    }

    @Test
    void deveListarSomenteSalasSemReservaAtivaNoPeriodo() {
        SalaCirurgica ocupada = new SalaCirurgica(1, 1);
        SalaCirurgica livre = new SalaCirurgica(2, 1);
        SalaCirurgica liberada = new SalaCirurgica(3, 1);
        ProcedimentoCirurgico agendado = criarCirurgia(ocupada);
        ProcedimentoCirurgico cancelado = criarCirurgia(liberada);
        cancelado.cancelar();
        when(repositorio.findAll()).thenReturn(List.of(liberada, ocupada, livre));
        when(repositorioAtendimentos.findAll()).thenReturn(List.of(cancelado, agendado));

        List<SalaCirurgica> resultado = servico.listarDisponiveis(data, LocalTime.of(9, 30), 30);

        assertEquals(List.of(livre, liberada), resultado);
    }

    @Test
    void deveRejeitarBuscaDeSalaComDuracaoZero() {
        assertThrows(IllegalArgumentException.class, () -> servico.listarDisponiveis(data, horario, 0));
    }

    private ProcedimentoCirurgico criarCirurgia(SalaCirurgica sala) {
        Paciente paciente = new Paciente("Ana", "12345678901", LocalDate.of(1990, 5, 10),
                "31912345678", "Rua A", "ana@example.com");
        Cirurgiao cirurgiao = new Cirurgiao("Paulo", "CRM-100", "31912345679", "paulo@example.com", "Cirurgia geral");
        return new ProcedimentoCirurgico(paciente, cirurgiao, sala, data, horario, 60, "Apendicectomia", "Geral");
    }
}
