package com.example.MedDesk.service;

import com.example.MedDesk.dto.InternacaoRequest;
import com.example.MedDesk.exception.AtendimentoIndisponivelException;
import com.example.MedDesk.model.ClinicoGeral;
import com.example.MedDesk.model.ConsultaRotina;
import com.example.MedDesk.model.HistoricoMedico;
import com.example.MedDesk.model.Internacao;
import com.example.MedDesk.model.Paciente;
import com.example.MedDesk.model.Quarto;
import com.example.MedDesk.repository.AtendimentoRepository;
import com.example.MedDesk.util.ControleInformacao;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class InternacaoServiceTest {
    private AtendimentoRepository repositorio;
    private InternacaoService servico;
    private Paciente paciente;
    private ClinicoGeral clinico;
    private Quarto quarto;
    private LocalDate altaPrevista;

    @BeforeEach
    void prepararInternacoes() {
        repositorio = mock(AtendimentoRepository.class);
        PacienteService pacientes = mock(PacienteService.class);
        ProfissionalSaudeService profissionais = mock(ProfissionalSaudeService.class);
        QuartoService quartos = mock(QuartoService.class);
        AtendimentoService atendimentos = new AtendimentoService(repositorio, new ControleInformacao<>(),
                pacientes, profissionais);
        servico = new InternacaoService(quartos, atendimentos);

        paciente = new Paciente("Ana", "12345678901", LocalDate.of(1990, 5, 10),
                "31912345678", "Rua A", "ana@example.com");
        clinico = new ClinicoGeral("Paulo", "CRM-100", "31912345679", "paulo@example.com");
        quarto = new Quarto(102, 1, 1);
        altaPrevista = LocalDate.now().plusDays(2);
        when(pacientes.buscarPorId(paciente.getId())).thenReturn(paciente);
        when(profissionais.buscarPorId(clinico.getId())).thenReturn(clinico);
        when(quartos.buscarPorNumero(quarto.getNumeroIdentificacao())).thenReturn(quarto);
    }

    @Test
    void deveImpedirSegundaInternacaoAtivaDoPacienteEmOutroQuarto() {
        Quarto quartoAtual = new Quarto(101, 1, 1);
        Internacao ativa = new Internacao(paciente, clinico, quartoAtual, altaPrevista);
        InternacaoRequest pedido = criarPedido(null);
        when(repositorio.findAll()).thenReturn(List.of(ativa));

        assertThrows(AtendimentoIndisponivelException.class, () -> servico.registrar(pedido));

        assertTrue(quarto.getPacientes().isEmpty());
    }

    @Test
    void deveManterInternacaoEObservacoesNoHistoricoAposAlta() {
        ConsultaRotina consultaAnterior = new ConsultaRotina(paciente, clinico,
                LocalDate.of(2020, 6, 10), LocalTime.of(9, 0), "Revisão");
        paciente.getHistoricoMedico().adicionarAtendimento(consultaAnterior);
        when(repositorio.findAll()).thenReturn(List.of());
        when(repositorio.save(any(Internacao.class))).thenAnswer(chamada -> chamada.getArgument(0));
        Internacao internacao = servico.registrar(criarPedido("  Paciente em observação  "));
        when(repositorio.findAll()).thenReturn(List.of(internacao));
        LocalDate diaAntesDaAlta = LocalDate.now();

        servico.registrarAlta(internacao.getId());

        HistoricoMedico historico = paciente.getHistoricoMedico();
        assertEquals(List.of(consultaAnterior, internacao), historico.consultarHistorico());
        assertEquals(quarto, internacao.getQuarto());
        assertEquals(altaPrevista, internacao.getDataPrevistaAlta());
        assertFalse(internacao.getDataEfetivaAlta().isBefore(internacao.getDataEntrada()));
        assertFalse(internacao.getDataEfetivaAlta().isBefore(diaAntesDaAlta));
        assertFalse(internacao.getDataEfetivaAlta().isAfter(LocalDate.now()));
        assertEquals("Paciente em observação", internacao.getObservacoes());
        List<String> informacoes = historico.getInformacoesRelevantes();
        assertEquals(2, informacoes.size());
        assertTrue(informacoes.get(0).endsWith("Internação: Paciente em observação"));
        assertTrue(informacoes.get(1).endsWith("Alta da internação no quarto 102"));
        assertTrue(quarto.possuiVagas());
    }

    @Test
    void devePermitirNovaInternacaoDepoisDaAltaAnterior() {
        Internacao anterior = new Internacao(paciente, clinico, quarto, altaPrevista);
        anterior.registrarAlta();
        when(repositorio.findAll()).thenReturn(List.of(anterior));
        when(repositorio.save(any(Internacao.class))).thenAnswer(chamada -> chamada.getArgument(0));
        InternacaoRequest pedido = criarPedido(null);

        Internacao nova = servico.registrar(pedido);

        assertTrue(nova.isAtiva());
        assertEquals(List.of(paciente), quarto.getPacientes());
    }

    @Test
    void deveListarApenasInternacoesAtivasDoQuartoSolicitado() {
        Internacao encerrada = new Internacao(paciente, clinico, quarto, altaPrevista);
        encerrada.registrarAlta();
        Internacao noQuarto = new Internacao(paciente, clinico, quarto, altaPrevista);
        Paciente outroPaciente = new Paciente("Bia", "12345678902", LocalDate.of(1991, 5, 10),
                "31912345678", "Rua B", "bia@example.com");
        Internacao emOutroQuarto = new Internacao(outroPaciente, clinico, new Quarto(101, 1, 1), altaPrevista);
        when(repositorio.findAll()).thenReturn(List.of(encerrada, emOutroQuarto, noQuarto));

        List<Internacao> resultado = servico.listar(true, quarto.getNumeroIdentificacao());

        assertEquals(List.of(noQuarto), resultado);
    }

    private InternacaoRequest criarPedido(String observacoes) {
        return new InternacaoRequest(paciente.getId(), clinico.getId(), quarto.getNumeroIdentificacao(),
                altaPrevista, observacoes);
    }
}
