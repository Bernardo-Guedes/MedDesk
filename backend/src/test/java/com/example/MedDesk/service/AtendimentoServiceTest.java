package com.example.MedDesk.service;

import com.example.MedDesk.dto.IndicadorProfissionalResponse;
import com.example.MedDesk.exception.AtendimentoIndisponivelException;
import com.example.MedDesk.model.Atendimento;
import com.example.MedDesk.model.ClinicoGeral;
import com.example.MedDesk.model.ConsultaRotina;
import com.example.MedDesk.model.Especialista;
import com.example.MedDesk.model.Paciente;
import com.example.MedDesk.model.ProfissionalSaude;
import com.example.MedDesk.model.enums.Especialidade;
import com.example.MedDesk.model.enums.ModalidadeAtendimento;
import com.example.MedDesk.repository.AtendimentoRepository;
import com.example.MedDesk.repository.ProfissionalSaudeRepository;
import com.example.MedDesk.util.ControleInformacao;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class AtendimentoServiceTest {
    private final LocalDate data = LocalDate.of(2030, 6, 10);
    private final LocalTime horario = LocalTime.of(9, 0);
    private AtendimentoRepository repositorio;
    private ProfissionalSaudeRepository repositorioProfissionais;
    private AtendimentoService servico;
    private Paciente paciente;
    private ClinicoGeral clinico;
    private ConsultaRotina consulta;

    @BeforeEach
    void prepararAgenda() {
        repositorio = mock(AtendimentoRepository.class);
        repositorioProfissionais = mock(ProfissionalSaudeRepository.class);
        ProfissionalSaudeService profissionais = new ProfissionalSaudeService(
                repositorioProfissionais, repositorio, new ControleInformacao<>(), new ControleInformacao<>());
        servico = new AtendimentoService(repositorio, new ControleInformacao<>(), null, profissionais);
        paciente = criarPaciente("Ana", "12345678901");
        clinico = new ClinicoGeral("Paulo", "CRM-100", "31912345679", "paulo@example.com");
        consulta = new ConsultaRotina(paciente, clinico, data, horario, "Revisão");
    }

    @Test
    void deveImpedirMesmoProfissionalNoMesmoHorario() {
        Paciente outraPaciente = criarPaciente("Bia", "12345678902");
        ConsultaRotina nova = new ConsultaRotina(outraPaciente, clinico, data, horario, "Retorno");
        when(repositorio.findAll()).thenReturn(List.of(consulta));

        assertThrows(AtendimentoIndisponivelException.class, () -> servico.verificarDisponibilidade(nova));
    }

    @Test
    void deveImpedirMesmoPacienteNoMesmoHorario() {
        ClinicoGeral outroClinico = new ClinicoGeral("Lia", "CRM-200", "31912345670", "lia@example.com");
        ConsultaRotina nova = new ConsultaRotina(paciente, outroClinico, data, horario, "Retorno");
        when(repositorio.findAll()).thenReturn(List.of(consulta));

        assertThrows(AtendimentoIndisponivelException.class, () -> servico.verificarDisponibilidade(nova));
    }

    @Test
    void deveImpedirSobreposicaoParcialDeHorarios() {
        ConsultaRotina nova = new ConsultaRotina(paciente, clinico, data, LocalTime.of(9, 29), "Retorno");
        when(repositorio.findAll()).thenReturn(List.of(consulta));

        assertThrows(AtendimentoIndisponivelException.class, () -> servico.verificarDisponibilidade(nova));
    }

    @Test
    void devePermitirHorarioQueComecaQuandoOutroTermina() {
        ConsultaRotina nova = new ConsultaRotina(paciente, clinico, data, LocalTime.of(9, 30), "Retorno");
        when(repositorio.findAll()).thenReturn(List.of(consulta));

        assertDoesNotThrow(() -> servico.verificarDisponibilidade(nova));
    }

    @Test
    void devePermitirReutilizarHorarioDeConsultaCancelada() {
        consulta.cancelar();
        ConsultaRotina nova = new ConsultaRotina(paciente, clinico, data, horario, "Retorno");
        when(repositorio.findAll()).thenReturn(List.of(consulta));

        assertDoesNotThrow(() -> servico.verificarDisponibilidade(nova));
    }

    @Test
    void deveRecusarAgendamentoNoPassado() {
        LocalDate dataPassada = LocalDate.of(2000, 1, 1);

        assertThrows(IllegalArgumentException.class, () -> servico.validarDataFutura(dataPassada, horario));
    }

    @Test
    void deveFiltrarSituacaoIgnorandoCaixaEEspacos() {
        ConsultaRotina cancelada = new ConsultaRotina(paciente, clinico, data, horario, "Retorno");
        cancelada.cancelar();
        when(repositorio.findAll()).thenReturn(List.of(cancelada, consulta));

        List<Atendimento> resultado = servico.filtrar(null, null, null, "  agendada  ");

        assertEquals(List.of(consulta), resultado);
    }

    @Test
    void deveFiltrarAtendimentosDoPacienteEmOrdemDeDataEHorario() {
        Paciente outraPaciente = criarPaciente("Bia", "12345678902");
        ConsultaRotina deOutroPaciente = new ConsultaRotina(outraPaciente, clinico, data, horario, "Revisão");
        ConsultaRotina posterior = new ConsultaRotina(paciente, clinico, data, LocalTime.of(10, 0), "Retorno");
        ConsultaRotina diaSeguinte = new ConsultaRotina(paciente, clinico, data.plusDays(1),
                LocalTime.of(8, 0), "Retorno");
        when(repositorio.findAll()).thenReturn(List.of(diaSeguinte, posterior, deOutroPaciente, consulta));

        List<Atendimento> resultado = servico.filtrar(paciente.getId(), null, null, null);

        assertEquals(List.of(consulta, posterior, diaSeguinte), resultado);
    }

    @Test
    void deveListarProfissionaisLivresDaEspecialidadeNoHorarioSolicitado() {
        Especialista ocupado = new Especialista("Beto", "CRM-200", "31912345670",
                "beto@example.com", Especialidade.CARDIOLOGIA);
        Especialista livre = new Especialista("Lia", "CRM-300", "31912345670",
                "lia@example.com", Especialidade.CARDIOLOGIA);
        Especialista ortopedista = new Especialista("Rui", "CRM-400", "31912345670",
                "rui@example.com", Especialidade.ORTOPEDIA);
        consulta.iniciar();
        Atendimento agendado = consulta.encaminhar(ocupado, Especialidade.CARDIOLOGIA, data, horario);
        when(repositorioProfissionais.findAll()).thenReturn(List.of(ortopedista, ocupado, livre));
        when(repositorio.findAll()).thenReturn(List.of(agendado));

        List<ProfissionalSaude> resultado = servico.listarProfissionaisDisponiveis(
                Especialidade.CARDIOLOGIA, data, LocalTime.of(9, 15));

        assertEquals(List.of(livre), resultado);
    }

    @Test
    void deveContarAtendimentosPorProfissionalEmOrdemDecrescenteIncluindoZero() {
        ClinicoGeral outroClinico = new ClinicoGeral("Ana", "CRM-200", "31912345670", "ana@example.com");
        ClinicoGeral semAtendimento = new ClinicoGeral("Bia", "CRM-300", "31912345670", "bia@example.com");
        ConsultaRotina retorno = new ConsultaRotina(paciente, clinico, data.plusDays(1), horario, "Retorno");
        ConsultaRotina outra = new ConsultaRotina(paciente, outroClinico, data.plusDays(2), horario, "Revisão");
        when(repositorioProfissionais.findAll()).thenReturn(List.of(outroClinico, semAtendimento, clinico));
        when(repositorio.findAll()).thenReturn(List.of(outra, retorno, consulta));

        List<IndicadorProfissionalResponse> resultado = servico.quantidadePorProfissional();

        assertEquals(List.of(
                new IndicadorProfissionalResponse(clinico.getId(), "Paulo", "CLINICO_GERAL", 2),
                new IndicadorProfissionalResponse(outroClinico.getId(), "Ana", "CLINICO_GERAL", 1),
                new IndicadorProfissionalResponse(semAtendimento.getId(), "Bia", "CLINICO_GERAL", 0)), resultado);
    }

    @Test
    void deveContarSomenteAtendimentosDoProfissionalSolicitado() {
        ClinicoGeral outroClinico = new ClinicoGeral("Ana", "CRM-200", "31912345670", "ana@example.com");
        ConsultaRotina outra = new ConsultaRotina(paciente, outroClinico, data.plusDays(1), horario, "Revisão");
        when(repositorioProfissionais.findAll()).thenReturn(List.of(outroClinico, clinico));
        when(repositorio.findAll()).thenReturn(List.of(outra, consulta));

        long total = servico.quantidadeDoProfissional(clinico.getId());

        assertEquals(1L, total);
    }

    @Test
    void deveRecusarAgendamentoSemHorario() {
        assertThrows(IllegalArgumentException.class, () -> servico.validarDataFutura(data, null));
    }

    @Test
    void deveRetornarListaVaziaQuandoNaoExistiremAtendimentos() {
        when(repositorio.findAll()).thenReturn(List.of());

        List<Atendimento> resultado = servico.filtrar(null, null, null, "AGENDADA");

        assertTrue(resultado.isEmpty());
    }

    @Test
    void deveContarAtendimentosPorModalidadeIncluindoModalidadesVazias() {
        when(repositorio.findAll()).thenReturn(List.of(consulta));

        Map<ModalidadeAtendimento, Long> totais = servico.quantidadePorModalidade();

        assertEquals(1L, totais.get(ModalidadeAtendimento.CONSULTA_ROTINA));
        assertEquals(0L, totais.get(ModalidadeAtendimento.EMERGENCIA));
    }

    private Paciente criarPaciente(String nome, String cpf) {
        return new Paciente(nome, cpf, LocalDate.of(1990, 5, 10),
                "31912345678", "Rua A", "paciente@example.com");
    }
}
