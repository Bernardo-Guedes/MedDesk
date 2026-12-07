package com.example.MedDesk.service;

import com.example.MedDesk.dto.ProcedimentoCirurgicoRequest;
import com.example.MedDesk.exception.AtendimentoIndisponivelException;
import com.example.MedDesk.model.ProcedimentoCirurgico;
import com.example.MedDesk.model.SalaCirurgica;
import com.example.MedDesk.model.enums.StatusProcedimentoCirurgico;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.function.Consumer;
import java.util.function.Predicate;

@Service
@Transactional
public class ProcedimentoCirurgicoService {

    private final AtendimentoService atendimentoService;
    private final SalaCirurgicaService salaCirurgicaService;

    public ProcedimentoCirurgicoService(AtendimentoService atendimentoService,
                                        SalaCirurgicaService salaCirurgicaService) {
        this.atendimentoService = atendimentoService;
        this.salaCirurgicaService = salaCirurgicaService;
    }

    public ProcedimentoCirurgico registrar(ProcedimentoCirurgicoRequest dto) {
        SalaCirurgica sala = salaCirurgicaService.buscarPorNumero(dto.numeroSalaCirurgica());
        atendimentoService.validarDataFutura(dto.data(), dto.horario());
        return atendimentoService.registrar(dto.pacienteId(), dto.cirurgiaoId(),
            (paciente, profissional) -> {
                    ProcedimentoCirurgico procedimento = new ProcedimentoCirurgico(paciente, profissional, sala,
                            dto.data(), dto.horario(), dto.duracaoPrevistaMinutos(), dto.descricao(), dto.tipo());
                    verificarSalaDisponivel(procedimento);
                    return procedimento;
            });
    }

    public void verificarSalaDisponivel(ProcedimentoCirurgico novo) {
        Predicate<ProcedimentoCirurgico> mesmaSalaNoPeriodo = p -> !p.getId().equals(novo.getId())
                && p.reservaSala(novo.getSalaCirurgica())
                && p.conflitaCom(novo);
        if (!atendimentoService.listarPorTipo(ProcedimentoCirurgico.class, mesmaSalaNoPeriodo).isEmpty()) {
            throw new AtendimentoIndisponivelException("A sala cirúrgica " + novo.getSalaCirurgica().getNumero()
                    + " já está reservada para outro procedimento entre " + novo.getInicio().toLocalTime()
                    + " e " + novo.getFim().toLocalTime() + " de " + novo.getData());
        }
    }

    public List<ProcedimentoCirurgico> listar(StatusProcedimentoCirurgico status, UUID cirurgiaoId) {
        Predicate<ProcedimentoCirurgico> filtro = p -> status == null || status == p.getStatusProcedimentoCirurgico();
        if (cirurgiaoId != null) {
            filtro = filtro.and(p -> p.getProfissionalSaude().getId().equals(cirurgiaoId));
        }
        return atendimentoService.listarPorTipo(ProcedimentoCirurgico.class, filtro);
    }

    public ProcedimentoCirurgico buscarPorId(UUID id) {
        return atendimentoService.buscarPorId(ProcedimentoCirurgico.class, id, "Procedimento cirúrgico");
    }

    public ProcedimentoCirurgico iniciar(UUID id) {
        return alterar(id, (ProcedimentoCirurgico procedimento) -> procedimento.iniciar());
    }

    public ProcedimentoCirurgico concluir(UUID id) {
        return alterar(id, (ProcedimentoCirurgico procedimento) -> procedimento.concluir());
    }

    public ProcedimentoCirurgico cancelar(UUID id) {
        return alterar(id, (ProcedimentoCirurgico procedimento) -> procedimento.cancelar());
    }

    public ProcedimentoCirurgico registrarObservacaoPre(UUID id, String observacao) {
        return alterar(id, p -> {
            p.registrarObservacaoPre(observacao);
            atendimentoService.registrarNoHistorico(p, "Cirurgia (" + p.getDescricao() + ") Pré-operatório: " + p.getObservacoesPreOperatorias());
        });
    }

    public ProcedimentoCirurgico registrarObservacaoPos(UUID id, String observacao) {
        return alterar(id, p -> {
            p.registrarObservacaoPos(observacao);
            atendimentoService.registrarNoHistorico(p, "Cirurgia (" + p.getDescricao() + ") Pós-operatório: " + p.getObservacoesPosOperatorias());
        });
    }

    private ProcedimentoCirurgico alterar(UUID id, Consumer<ProcedimentoCirurgico> acao) {
        return atendimentoService.alterar(ProcedimentoCirurgico.class, id, "Procedimento cirúrgico", acao);
    }
}