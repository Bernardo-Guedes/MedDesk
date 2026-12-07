package com.example.MedDesk.service;

import com.example.MedDesk.dto.ConsultaRotinaRequest;
import com.example.MedDesk.model.ClinicoGeral;
import com.example.MedDesk.model.Consulta;
import com.example.MedDesk.model.ConsultaRotina;
import com.example.MedDesk.model.Paciente;
import com.example.MedDesk.model.enums.StatusConsulta;
import com.example.MedDesk.repository.AtendimentoRepository;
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

class ConsultaServiceTest {
    private final LocalDate data = LocalDate.of(2030, 6, 10);
    private final LocalTime horario = LocalTime.of(9, 0);
    private AtendimentoRepository repositorio;
    private Paciente paciente;
    private ClinicoGeral clinico;
    private ConsultaService servico;

    @BeforeEach
    void prepararServicos() {
        repositorio = mock(AtendimentoRepository.class);
        PacienteService pacientes = mock(PacienteService.class);
        ProfissionalSaudeService profissionais = mock(ProfissionalSaudeService.class);
        AtendimentoService atendimentos = new AtendimentoService(repositorio, new ControleInformacao<>(),
                pacientes, profissionais);
        servico = new ConsultaService(atendimentos);
        paciente = new Paciente("Ana", "12345678901", LocalDate.of(1990, 5, 10),
                "31912345678", "Rua A", "ana@example.com");
        clinico = new ClinicoGeral("Paulo", "CRM-100", "31912345679", "paulo@example.com");
        when(pacientes.buscarPorId(paciente.getId())).thenReturn(paciente);
        when(profissionais.buscarPorId(clinico.getId())).thenReturn(clinico);
    }

    @Test
    void deveRegistrarConsultaValidaNoHistoricoDoPaciente() {
        LocalDate dataFutura = LocalDate.now().plusDays(1);
        ConsultaRotinaRequest pedido = new ConsultaRotinaRequest(
                paciente.getId(), clinico.getId(), dataFutura, horario, "Revisão");
        when(repositorio.findAll()).thenReturn(List.of());
        when(repositorio.save(any(ConsultaRotina.class))).thenAnswer(chamada -> chamada.getArgument(0));

        Consulta consulta = servico.registrarRotina(pedido);

        assertEquals(StatusConsulta.AGENDADA, consulta.getStatusConsulta());
        assertEquals(dataFutura, consulta.getData());
        assertEquals(clinico, consulta.getProfissionalSaude());
        assertEquals(List.of(consulta), paciente.getHistoricoMedico().consultarHistorico());
    }

    @Test
    void deveFiltrarConsultasPorProfissional() {
        ClinicoGeral outroClinico = new ClinicoGeral("Lia", "CRM-200", "31912345670", "lia@example.com");
        Consulta esperada = new ConsultaRotina(paciente, clinico, data, horario, "Revisão");
        Consulta outra = new ConsultaRotina(paciente, outroClinico, data, horario, "Retorno");
        when(repositorio.findAll()).thenReturn(List.of(outra, esperada));

        List<Consulta> resultado = servico.listar(null, clinico.getId());

        assertEquals(List.of(esperada), resultado);
    }

    @Test
    void deveRetornarListaVaziaQuandoProfissionalNaoTemConsultas() {
        ClinicoGeral outroClinico = new ClinicoGeral("Lia", "CRM-200", "31912345670", "lia@example.com");
        Consulta outra = new ConsultaRotina(paciente, outroClinico, data, horario, "Retorno");
        when(repositorio.findAll()).thenReturn(List.of(outra));

        List<Consulta> resultado = servico.listar(null, clinico.getId());

        assertTrue(resultado.isEmpty());
    }

    @Test
    void deveContarSomenteConsultasConcluidasDentroDoPeriodoInclusivo() {
        LocalDate fim = data.plusDays(2);
        Consulta noInicio = criarConcluida(data);
        Consulta noFim = criarConcluida(fim);
        Consulta fora = criarConcluida(fim.plusDays(1));
        Consulta agendada = new ConsultaRotina(paciente, clinico, data.plusDays(1), horario, "Revisão");
        when(repositorio.findAll()).thenReturn(List.of(agendada, fora, noFim, noInicio));

        long quantidade = servico.quantidadeRealizadas(data, fim);

        assertEquals(2, quantidade);
    }

    @Test
    void deveRecusarPeriodoComFimAnteriorAoInicio() {
        LocalDate fim = data.minusDays(1);

        assertThrows(IllegalArgumentException.class, () -> servico.quantidadeRealizadas(data, fim));
    }

    private Consulta criarConcluida(LocalDate dia) {
        Consulta consulta = new ConsultaRotina(paciente, clinico, dia, horario, "Revisão");
        consulta.iniciar();
        consulta.concluir();
        return consulta;
    }
}
