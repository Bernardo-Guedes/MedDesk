package com.example.MedDesk.service;

import com.example.MedDesk.dto.ProfissionalRequest;
import com.example.MedDesk.exception.RecursoNaoEncontradoException;
import com.example.MedDesk.exception.RegraNegocioException;
import com.example.MedDesk.model.ClinicoGeral;
import com.example.MedDesk.model.ConsultaRotina;
import com.example.MedDesk.model.Especialista;
import com.example.MedDesk.model.Paciente;
import com.example.MedDesk.model.ProfissionalSaude;
import com.example.MedDesk.model.enums.Especialidade;
import com.example.MedDesk.repository.AtendimentoRepository;
import com.example.MedDesk.repository.ProfissionalSaudeRepository;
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

class ProfissionalSaudeServiceTest {
    private ProfissionalSaudeRepository repositorio;
    private AtendimentoRepository repositorioAtendimentos;
    private ProfissionalSaudeService servico;
    private Especialista cardiologista;

    @BeforeEach
    void prepararCadastro() {
        repositorio = mock(ProfissionalSaudeRepository.class);
        repositorioAtendimentos = mock(AtendimentoRepository.class);
        servico = new ProfissionalSaudeService(repositorio, repositorioAtendimentos, new ControleInformacao<>(),
                new ControleInformacao<>());
        cardiologista = new Especialista("Lia", "CRM-200", "31912345670", "lia@example.com", Especialidade.CARDIOLOGIA);
    }

    @Test
    void deveCadastrarEspecialistaNaEspecialidadeInformada() {
        ProfissionalRequest pedido = criarPedido("ESPECIALISTA", " CRM-200 ", "lia@example.com");
        when(repositorio.findAll()).thenReturn(List.of());
        when(repositorio.save(any(ProfissionalSaude.class))).thenAnswer(chamada -> chamada.getArgument(0));

        ProfissionalSaude cadastrado = servico.cadastrar(pedido);

        Especialista especialista = assertInstanceOf(Especialista.class, cadastrado);
        assertTrue(especialista.atuaEm(Especialidade.CARDIOLOGIA));
        assertEquals("CRM-200", especialista.getRegistroProfissional());
    }

    @Test
    void deveImpedirCadastroComRegistroDuplicadoMesmoComEspacos() {
        ProfissionalRequest pedido = criarPedido("ESPECIALISTA", " CRM-200 ", "lia@example.com");
        when(repositorio.findAll()).thenReturn(List.of(cardiologista));

        assertThrows(RegraNegocioException.class, () -> servico.cadastrar(pedido));
    }

    @Test
    void deveImpedirCadastroComCategoriaInvalida() {
        ProfissionalRequest pedido = criarPedido("CATEGORIA_INVALIDA", "CRM-200", "lia@example.com");
        when(repositorio.findAll()).thenReturn(List.of());

        assertThrows(RegraNegocioException.class, () -> servico.cadastrar(pedido));
    }

    @Test
    void deveRejeitarEmailInvalidoNoCadastro() {
        ProfissionalRequest pedido = criarPedido("ESPECIALISTA", "CRM-200", "lia-sem-arroba");
        when(repositorio.findAll()).thenReturn(List.of());

        assertThrows(IllegalArgumentException.class, () -> servico.cadastrar(pedido));
    }

    @Test
    void deveBuscarProfissionalPeloId() {
        when(repositorio.findAll()).thenReturn(List.of(cardiologista));

        ProfissionalSaude encontrado = servico.buscarPorId(cardiologista.getId());

        assertEquals(cardiologista, encontrado);
    }

    @Test
    void deveInformarQuandoProfissionalNaoForEncontradoPeloId() {
        UUID idInexistente = UUID.fromString("00000000-0000-0000-0000-000000000001");
        when(repositorio.findAll()).thenReturn(List.of(cardiologista));

        assertThrows(RecursoNaoEncontradoException.class, () -> servico.buscarPorId(idInexistente));
    }

    @Test
    void deveFiltrarProfissionaisPelaEspecialidade() {
        ClinicoGeral clinico = new ClinicoGeral("Paulo", "CRM-100", "31912345679", "paulo@example.com");
        Especialista ortopedista = new Especialista("Rui", "CRM-300", "31912345677",
                "rui@example.com", Especialidade.ORTOPEDIA);
        when(repositorio.findAll()).thenReturn(List.of(ortopedista, cardiologista, clinico));

        List<ProfissionalSaude> resultado = servico.listar(Especialidade.CARDIOLOGIA, "ESPECIALISTA");

        assertEquals(List.of(cardiologista), resultado);
    }

    @Test
    void deveImpedirTrocaDaCategoriaDeProfissionalCadastrado() {
        ProfissionalRequest pedido = criarPedido("CLINICO_GERAL", "CRM-200", "lia@example.com");
        when(repositorio.findAll()).thenReturn(List.of(cardiologista));

        assertThrows(RegraNegocioException.class, () -> servico.atualizar(cardiologista.getId(), pedido));
    }

    @Test
    void deveImpedirTrocaDeEspecialidadeQuandoProfissionalJaTemAtendimento() {
        Paciente paciente = new Paciente("Ana", "12345678901", LocalDate.of(1990, 5, 10),
                "31912345678", "Rua A", "ana@example.com");
        ClinicoGeral clinico = new ClinicoGeral("Paulo", "CRM-100", "31912345679", "paulo@example.com");
        LocalDate data = LocalDate.of(2030, 6, 10);
        LocalTime horario = LocalTime.of(9, 0);
        ConsultaRotina origem = new ConsultaRotina(paciente, clinico, data, horario, "Revisão");
        origem.iniciar();
        when(repositorioAtendimentos.findAll()).thenReturn(List.of(
                origem.encaminhar(cardiologista, Especialidade.CARDIOLOGIA, data.plusDays(1), horario)));
        when(repositorio.findAll()).thenReturn(List.of(cardiologista));
        ProfissionalRequest pedido = new ProfissionalRequest("ESPECIALISTA", "Lia", "CRM-200",
                "31912345670", "lia@example.com", Especialidade.NEUROLOGIA, null);

        assertThrows(RegraNegocioException.class, () -> servico.atualizar(cardiologista.getId(), pedido));

        assertEquals(Especialidade.CARDIOLOGIA, cardiologista.getEspecialidade());
    }

    @Test
    void devePermitirTrocaDeEspecialidadeQuandoProfissionalNaoTemAtendimento() {
        ProfissionalRequest pedido = new ProfissionalRequest("ESPECIALISTA", "Lia", "CRM-200",
                "31912345670", "lia@example.com", Especialidade.NEUROLOGIA, null);
        when(repositorioAtendimentos.findAll()).thenReturn(List.of());
        when(repositorio.findAll()).thenReturn(List.of(cardiologista));
        when(repositorio.save(cardiologista)).thenReturn(cardiologista);

        ProfissionalSaude atualizado = servico.atualizar(cardiologista.getId(), pedido);

        assertEquals(cardiologista, atualizado);
        assertEquals(Especialidade.NEUROLOGIA, cardiologista.getEspecialidade());
    }

    private ProfissionalRequest criarPedido(String categoria, String registro, String email) {
        return new ProfissionalRequest(categoria, "Lia", registro, "31912345670", email,
                Especialidade.CARDIOLOGIA, null);
    }
}
