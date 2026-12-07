package com.example.MedDesk.model;

import com.example.MedDesk.exception.RecursoNaoEncontradoException;
import com.example.MedDesk.exception.RegraNegocioException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class HistoricoMedicoTest {
    private final LocalDate data = LocalDate.of(2030, 6, 10);
    private Paciente paciente;
    private ClinicoGeral clinico;
    private HistoricoMedico historico;

    @BeforeEach
    void prepararHistorico() {
        paciente = new Paciente("Ana", "12345678901", LocalDate.of(1990, 5, 10),
                "31912345678", "Rua A", "ana@example.com");
        clinico = new ClinicoGeral("Paulo", "CRM-100", "31912345679", "paulo@example.com");
        historico = paciente.getHistoricoMedico();
    }

    @Test
    void deveOrdenarAtendimentosPorDataEHorario() {
        ConsultaRotina cedo = criarConsulta(data, LocalTime.of(8, 0));
        ConsultaRotina tarde = criarConsulta(data, LocalTime.of(16, 0));
        ConsultaRotina diaSeguinte = criarConsulta(data.plusDays(1), LocalTime.of(7, 0));
        historico.adicionarAtendimento(diaSeguinte);
        historico.adicionarAtendimento(tarde);
        historico.adicionarAtendimento(cedo);

        List<Atendimento> resultado = historico.consultarHistorico();

        assertEquals(List.of(cedo, tarde, diaSeguinte), resultado);
    }

    @Test
    void deveRecusarAtendimentoDuplicadoNoHistorico() {
        ConsultaRotina consulta = criarConsulta(data, LocalTime.of(9, 0));
        historico.adicionarAtendimento(consulta);

        assertThrows(RegraNegocioException.class, () -> historico.adicionarAtendimento(consulta));

        assertEquals(List.of(consulta), historico.consultarHistorico());
    }

    @Test
    void deveBuscarAtendimentoRegistradoNoHistorico() {
        ConsultaRotina consulta = criarConsulta(data, LocalTime.of(9, 0));
        historico.adicionarAtendimento(criarConsulta(data, LocalTime.of(8, 0)));
        historico.adicionarAtendimento(consulta);

        Atendimento resultado = historico.buscarAtendimento(consulta.getId());

        assertEquals(consulta, resultado);
    }

    @Test
    void deveRejeitarInformacaoRelevanteEmBranco() {
        assertThrows(RegraNegocioException.class, () -> historico.adicionarInformacaoRelevante(" "));

        assertTrue(historico.getInformacoesRelevantes().isEmpty());
    }

    @Test
    void deveInformarQuandoAtendimentoNaoConstarNoHistorico() {
        UUID idInexistente = UUID.fromString("00000000-0000-0000-0000-000000000001");

        assertThrows(RecursoNaoEncontradoException.class, () -> historico.buscarAtendimento(idInexistente));
    }

    private ConsultaRotina criarConsulta(LocalDate dia, LocalTime horario) {
        return new ConsultaRotina(paciente, clinico, dia, horario, "Revisão");
    }
}
