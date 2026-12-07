package com.example.MedDesk.service;

import com.example.MedDesk.exception.RegraNegocioException;
import com.example.MedDesk.model.ClinicoGeral;
import com.example.MedDesk.model.Emergencia;
import com.example.MedDesk.model.Paciente;
import com.example.MedDesk.model.enums.Prioridade;
import com.example.MedDesk.model.enums.StatusEmergencia;
import com.example.MedDesk.repository.AtendimentoRepository;
import com.example.MedDesk.util.ControleInformacao;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.spy;
import static org.mockito.Mockito.when;

class EmergenciaServiceTest {
    private AtendimentoRepository repositorio;
    private EmergenciaService servico;
    private Paciente paciente;
    private ClinicoGeral clinico;

    @BeforeEach
    void prepararAtendimentos() {
        repositorio = mock(AtendimentoRepository.class);
        AtendimentoService atendimentos = new AtendimentoService(repositorio, new ControleInformacao<>(), null, null);
        servico = new EmergenciaService(atendimentos);
        paciente = new Paciente("Ana", "12345678901", LocalDate.of(1990, 5, 10),
                "31912345678", "Rua A", "ana@example.com");
        clinico = new ClinicoGeral("Paulo", "CRM-100", "31912345679", "paulo@example.com");
    }

    @Test
    void deveOrdenarDaMaiorPrioridadeAteAMenor() {
        Emergencia baixa = new Emergencia(paciente, clinico, Prioridade.BAIXA);
        Emergencia moderada = new Emergencia(paciente, clinico, Prioridade.MODERADA);
        Emergencia alta = new Emergencia(paciente, clinico, Prioridade.ALTA);
        Emergencia critica = new Emergencia(paciente, clinico, Prioridade.CRITICA);
        when(repositorio.findAll()).thenReturn(List.of(baixa, critica, moderada, alta));

        List<Emergencia> resultado = servico.listar(null);

        assertEquals(List.of(critica, alta, moderada, baixa), resultado);
    }

    @Test
    void deveDesempatarPrioridadePelaDataEPeloHorario() {
        LocalDate data = LocalDate.of(2030, 6, 10);
        Emergencia primeiroDia = criarEmergenciaComHorario(data, LocalTime.of(14, 0));
        Emergencia segundoDiaCedo = criarEmergenciaComHorario(data.plusDays(1), LocalTime.of(8, 0));
        Emergencia segundoDiaTarde = criarEmergenciaComHorario(data.plusDays(1), LocalTime.of(14, 0));
        when(repositorio.findAll()).thenReturn(List.of(segundoDiaTarde, segundoDiaCedo, primeiroDia));

        List<Emergencia> resultado = servico.listar(null);

        assertEquals(List.of(primeiroDia, segundoDiaCedo, segundoDiaTarde), resultado);
    }

    @Test
    void deveFiltrarEmergenciasPelaSituacao() {
        Emergencia aguardando = new Emergencia(paciente, clinico, Prioridade.BAIXA);
        Emergencia emAtendimento = new Emergencia(paciente, clinico, Prioridade.ALTA);
        emAtendimento.iniciar();
        when(repositorio.findAll()).thenReturn(List.of(emAtendimento, aguardando));

        List<Emergencia> resultado = servico.listar(StatusEmergencia.AGUARDANDO_AVALIACAO);

        assertEquals(List.of(aguardando), resultado);
    }

    @Test
    void deveCriarEmergenciaComPrioridadeEAguardandoAvaliacao() {
        Emergencia emergencia = new Emergencia(paciente, clinico, Prioridade.CRITICA);

        assertEquals(Prioridade.CRITICA, emergencia.getPrioridade());
        assertEquals(StatusEmergencia.AGUARDANDO_AVALIACAO, emergencia.getStatusEmergencia());
    }

    @Test
    void deveRejeitarEmergenciaSemPrioridade() {
        assertThrows(IllegalArgumentException.class, () -> new Emergencia(paciente, clinico, null));
    }

    @Test
    void deveConcluirEmergenciaJaIniciadaELiberarAgenda() {
        Emergencia emergencia = new Emergencia(paciente, clinico, Prioridade.ALTA);
        emergencia.iniciar();

        emergencia.concluir();

        assertEquals(StatusEmergencia.CONCLUIDO, emergencia.getStatusEmergencia());
        assertFalse(emergencia.ocupaAgenda());
    }

    @Test
    void deveRecusarConclusaoDeEmergenciaQueAguardaAvaliacao() {
        Emergencia emergencia = new Emergencia(paciente, clinico, Prioridade.ALTA);

        assertThrows(RegraNegocioException.class, emergencia::concluir);

        assertEquals(StatusEmergencia.AGUARDANDO_AVALIACAO, emergencia.getStatusEmergencia());
    }

    private Emergencia criarEmergenciaComHorario(LocalDate data, LocalTime horario) {
        Emergencia emergencia = spy(new Emergencia(paciente, clinico, Prioridade.ALTA));
        when(emergencia.getData()).thenReturn(data);
        when(emergencia.getHorario()).thenReturn(horario);
        return emergencia;
    }
}
