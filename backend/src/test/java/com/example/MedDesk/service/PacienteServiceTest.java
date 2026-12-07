package com.example.MedDesk.service;

import com.example.MedDesk.dto.PacienteRequest;
import com.example.MedDesk.exception.RecursoNaoEncontradoException;
import com.example.MedDesk.exception.RegraNegocioException;
import com.example.MedDesk.model.ClinicoGeral;
import com.example.MedDesk.model.ConsultaRotina;
import com.example.MedDesk.model.Paciente;
import com.example.MedDesk.repository.PacienteRepository;
import com.example.MedDesk.util.ControleInformacao;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class PacienteServiceTest {
    private final LocalDate nascimento = LocalDate.of(1990, 5, 10);
    private PacienteRepository repositorio;
    private PacienteService servico;
    private Paciente paciente;

    @BeforeEach
    void prepararCadastro() {
        repositorio = mock(PacienteRepository.class);
        servico = new PacienteService(repositorio, new ControleInformacao<>());
        paciente = new Paciente("Ana", "12345678901", nascimento, "31912345678", "Rua A", "ana@example.com");
    }

    @Test
    void deveCadastrarPacienteComCpfNormalizado() {
        PacienteRequest pedido = criarPedido("123.456.789-01", nascimento);
        when(repositorio.findAll()).thenReturn(List.of());
        when(repositorio.save(any(Paciente.class))).thenAnswer(chamada -> chamada.getArgument(0));

        Paciente cadastrado = servico.cadastrar(pedido);

        assertEquals("12345678901", cadastrado.getCpf());
        assertTrue(cadastrado.getHistoricoMedico().isVazio());
    }

    @Test
    void deveImpedirCadastroComCpfDuplicadoMesmoComFormatacaoDiferente() {
        PacienteRequest pedido = criarPedido("123.456.789-01", nascimento);
        when(repositorio.findAll()).thenReturn(List.of(paciente));

        assertThrows(RegraNegocioException.class, () -> servico.cadastrar(pedido));
    }

    @Test
    void deveImpedirCadastroComCpfCurto() {
        PacienteRequest pedido = criarPedido("123.456.789-0", nascimento);

        assertThrows(IllegalArgumentException.class, () -> servico.cadastrar(pedido));
    }

    @Test
    void deveImpedirCadastroComDataDeNascimentoFutura() {
        PacienteRequest pedido = criarPedido("12345678901", LocalDate.now().plusDays(1));

        assertThrows(IllegalArgumentException.class, () -> servico.cadastrar(pedido));
    }

    @Test
    void deveBuscarPacientePeloCpfComMascara() {
        when(repositorio.findAll()).thenReturn(List.of(paciente));

        Paciente encontrado = servico.buscarPorCpf("123.456.789-01");

        assertEquals(paciente, encontrado);
    }

    @Test
    void deveInformarQuandoPacienteNaoForEncontradoPeloId() {
        UUID idInexistente = UUID.fromString("00000000-0000-0000-0000-000000000001");
        when(repositorio.findAll()).thenReturn(List.of(paciente));

        assertThrows(RecursoNaoEncontradoException.class, () -> servico.buscarPorId(idInexistente));
    }

    @Test
    void deveBuscarPacientesPorTrechoDoNomeEmOrdemAlfabetica() {
        Paciente mariana = new Paciente("Mariana", "12345678902", nascimento,
                "31912345678", "Rua B", "mariana@example.com");
        Paciente bia = new Paciente("Bia", "12345678903", nascimento, "31912345678", "Rua C", "bia@example.com");
        when(repositorio.findAll()).thenReturn(List.of(mariana, bia, paciente));

        List<Paciente> resultado = servico.listar("  ANA  ");

        assertEquals(List.of(paciente, mariana), resultado);
    }

    @Test
    void devePermitirAtualizarPacienteMantendoOProprioCpf() {
        PacienteRequest pedido = new PacienteRequest("Ana Maria", "123.456.789-01", nascimento,
                "31912345678", "Rua B", "ana@example.com");
        when(repositorio.findAll()).thenReturn(List.of(paciente));
        when(repositorio.save(paciente)).thenReturn(paciente);

        Paciente atualizado = servico.atualizar(paciente.getId(), pedido);

        assertEquals(paciente.getId(), atualizado.getId());
        assertEquals("Ana Maria", atualizado.getNome());
        assertEquals("12345678901", atualizado.getCpf());
    }

    @Test
    void deveImpedirRemocaoDePacienteComAtendimentoNoHistorico() {
        ClinicoGeral clinico = new ClinicoGeral("Paulo", "CRM-100", "31912345679", "paulo@example.com");
        ConsultaRotina consulta = new ConsultaRotina(paciente, clinico, LocalDate.of(2030, 6, 10),
                LocalTime.of(9, 0), "Revisão");
        paciente.getHistoricoMedico().adicionarAtendimento(consulta);
        when(repositorio.findAll()).thenReturn(List.of(paciente));

        assertThrows(RegraNegocioException.class, () -> servico.remover(paciente.getId()));
    }

    private PacienteRequest criarPedido(String cpf, LocalDate dataNascimento) {
        return new PacienteRequest("Ana", cpf, dataNascimento, "31912345678", "Rua A", "ana@example.com");
    }
}
