package com.example.MedDesk.service;

import com.example.MedDesk.dto.ProcedimentoCirurgicoRequest;
import com.example.MedDesk.exception.AtendimentoIndisponivelException;
import com.example.MedDesk.model.Cirurgiao;
import com.example.MedDesk.model.Paciente;
import com.example.MedDesk.model.ProcedimentoCirurgico;
import com.example.MedDesk.model.SalaCirurgica;
import com.example.MedDesk.model.enums.StatusProcedimentoCirurgico;
import com.example.MedDesk.repository.AtendimentoRepository;
import com.example.MedDesk.repository.SalaCirurgicaRepository;
import com.example.MedDesk.util.ControleInformacao;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class ProcedimentoCirurgicoServiceTest {
    private final LocalDate data = LocalDate.of(2030, 6, 10);
    private final LocalTime horario = LocalTime.of(9, 0);
    private AtendimentoRepository repositorio;
    private SalaCirurgicaRepository repositorioSalas;
    private PacienteService pacientes;
    private ProfissionalSaudeService profissionais;
    private ProcedimentoCirurgicoService servico;
    private SalaCirurgica sala;
    private Paciente paciente;
    private Cirurgiao cirurgiao;

    @BeforeEach
    void prepararAgendaCirurgica() {
        repositorio = mock(AtendimentoRepository.class);
        repositorioSalas = mock(SalaCirurgicaRepository.class);
        pacientes = mock(PacienteService.class);
        profissionais = mock(ProfissionalSaudeService.class);
        AtendimentoService atendimentos = new AtendimentoService(repositorio, new ControleInformacao<>(),
                pacientes, profissionais);
        SalaCirurgicaService salas = new SalaCirurgicaService(repositorioSalas, new ControleInformacao<>(), atendimentos);
        servico = new ProcedimentoCirurgicoService(atendimentos, salas);
        sala = new SalaCirurgica(1, 1);
        paciente = new Paciente("Ana", "12345678901", LocalDate.of(1990, 5, 10),
                "31912345678", "Rua A", "ana@example.com");
        cirurgiao = new Cirurgiao("Paulo", "CRM-100", "31912345679", "paulo@example.com", "Cirurgia geral");
    }

    @Test
    void deveAgendarCirurgiaQuandoSalaEstiverLivre() {
        LocalDate dataFutura = LocalDate.now().plusDays(1);
        ProcedimentoCirurgicoRequest pedido = new ProcedimentoCirurgicoRequest(
                paciente.getId(), cirurgiao.getId(), sala.getNumero(), dataFutura, horario, 60, "Apendicectomia", "Geral");
        when(repositorioSalas.findAll()).thenReturn(List.of(sala));
        when(pacientes.buscarPorId(paciente.getId())).thenReturn(paciente);
        when(profissionais.buscarPorId(cirurgiao.getId())).thenReturn(cirurgiao);
        when(repositorio.findAll()).thenReturn(List.of());
        when(repositorio.save(any(ProcedimentoCirurgico.class))).thenAnswer(chamada -> chamada.getArgument(0));

        ProcedimentoCirurgico agendado = servico.registrar(pedido);

        assertEquals(StatusProcedimentoCirurgico.AGENDADO, agendado.getStatusProcedimentoCirurgico());
        assertTrue(agendado.reservaSala(sala));
        assertEquals(LocalTime.of(10, 0), agendado.getFim().toLocalTime());
    }

    @Test
    void deveImpedirSobreposicaoDeCirurgiasNaMesmaSala() {
        ProcedimentoCirurgico agendado = criarCirurgia(horario);
        ProcedimentoCirurgico novo = criarCirurgia(LocalTime.of(9, 30));
        when(repositorio.findAll()).thenReturn(List.of(agendado));

        assertThrows(AtendimentoIndisponivelException.class, () -> servico.verificarSalaDisponivel(novo));
    }

    @Test
    void devePermitirUsarAMesmaSalaNoFimDaReservaAnterior() {
        ProcedimentoCirurgico agendado = criarCirurgia(horario);
        ProcedimentoCirurgico novo = criarCirurgia(LocalTime.of(10, 0));
        when(repositorio.findAll()).thenReturn(List.of(agendado));

        assertDoesNotThrow(() -> servico.verificarSalaDisponivel(novo));
    }

    @Test
    void deveRegistrarObservacaoPosOperatoriaNoHistoricoDoPaciente() {
        ProcedimentoCirurgico cirurgia = criarCirurgia(horario);
        cirurgia.iniciar();
        cirurgia.concluir();
        when(repositorio.findAll()).thenReturn(List.of(cirurgia));
        when(repositorio.save(cirurgia)).thenReturn(cirurgia);

        servico.registrarObservacaoPos(cirurgia.getId(), "Sem intercorrências");

        assertEquals(List.of(data + " - Cirurgia (Apendicectomia) Pós-operatório: Sem intercorrências"),
                paciente.getHistoricoMedico().getInformacoesRelevantes());
    }

    private ProcedimentoCirurgico criarCirurgia(LocalTime inicio) {
        return new ProcedimentoCirurgico(paciente, cirurgiao, sala, data, inicio, 60, "Apendicectomia", "Geral");
    }
}
