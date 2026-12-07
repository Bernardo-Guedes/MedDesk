package com.example.MedDesk.service;

import com.example.MedDesk.dto.ConsultaRotinaRequest;
import com.example.MedDesk.dto.EncaminhamentoRequest;
import com.example.MedDesk.dto.ReagendamentoRequest;
import com.example.MedDesk.model.Consulta;
import com.example.MedDesk.model.ConsultaRotina;
import com.example.MedDesk.model.enums.StatusConsulta;
import com.example.MedDesk.model.interfaces.CalculadoraIndicadores;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.function.Consumer;
import java.util.function.Predicate;

@Service
@Transactional
public class ConsultaService{

    private final AtendimentoService atendimentoService;

    public ConsultaService(AtendimentoService atendimentoService) {
        this.atendimentoService = atendimentoService;
    }


    public Consulta registrarRotina(ConsultaRotinaRequest dto) {
        atendimentoService.validarDataFutura(dto.data(), dto.horario());
        return atendimentoService.registrar(dto.pacienteId(), dto.profissionalId(),
                (paciente, profissional) -> new ConsultaRotina(
                        paciente, profissional, dto.data(), dto.horario(), dto.motivo()));
    }

    public Consulta encaminhar(EncaminhamentoRequest dto) {
        ConsultaRotina origem = atendimentoService.buscarPorId(ConsultaRotina.class, dto.consultaOrigemId(), "Consulta de rotina");
        atendimentoService.validarDataFutura(dto.data(), dto.horario());
        return atendimentoService.registrar(origem.getPaciente().getId(), dto.especialistaId(),
                (paciente, especialista) -> origem.encaminhar(especialista, dto.especialidade(), dto.data(), dto.horario()));
    }

    public List<Consulta> listar(StatusConsulta status, UUID profissionalId) {
        Predicate<Consulta> filtro = c -> status == null || status == c.getStatusConsulta();
        if (profissionalId != null) {
            filtro = filtro.and(c -> c.getProfissionalSaude().getId().equals(profissionalId));
        }
        return atendimentoService.listarPorTipo(Consulta.class, filtro);
    }


    public Consulta buscarPorId(UUID id) {
        return atendimentoService.buscarPorId(Consulta.class, id, "Consulta");
    }

    public long quantidadeRealizadas(LocalDate inicio, LocalDate fim) {
        if (inicio == null || fim == null || fim.isBefore(inicio)) {
            throw new IllegalArgumentException("Informe um período válido (início não pode ser posterior ao fim)");
        }
        Predicate<Consulta> realizadaNoPeriodo = c ->
                c.getStatusConsulta() == StatusConsulta.CONCLUIDA
                && !c.getData().isBefore(inicio)
                && !c.getData().isAfter(fim);

        CalculadoraIndicadores<Consulta> contagem = CalculadoraIndicadores.contagem();
        return contagem.calcular(atendimentoService.listarPorTipo(Consulta.class, realizadaNoPeriodo));
    }

    public Consulta confirmar(UUID id) {
        return alterar(id, (Consulta consulta) -> consulta.confirmar());
    }

    public Consulta iniciar(UUID id) {
        return alterar(id, (Consulta consulta) -> consulta.iniciar());
    }

    public Consulta concluir(UUID id) {
        return alterar(id, (Consulta consulta) -> consulta.concluir());
    }

    public Consulta cancelar(UUID id) {
        return alterar(id, (Consulta consulta) -> consulta.cancelar());
    }

    public Consulta informarAusencia(UUID id) {
        return alterar(id, (Consulta consulta) -> consulta.informarAusencia());
    }

    public Consulta reagendar(UUID id, ReagendamentoRequest dto) {
        atendimentoService.validarDataFutura(dto.data(), dto.horario());
        return alterar(id, c -> {
            c.reagendar(dto.data(), dto.horario());
            atendimentoService.verificarDisponibilidade(c);
        });
    }

    public Consulta registrarObservacoes(UUID id, String observacao) {
        return alterar(id, c -> {
            c.registrarObservacoes(observacao);
            atendimentoService.registrarNoHistorico(c, "Consulta: " + c.getObservacoes());
        });
    }

    private Consulta alterar(UUID id, Consumer<Consulta> acao) {
        return atendimentoService.alterar(Consulta.class, id, "Consulta", acao);
    }
}