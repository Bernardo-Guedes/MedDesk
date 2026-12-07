package com.example.MedDesk.service;

import com.example.MedDesk.dto.InternacaoRequest;
import com.example.MedDesk.exception.AtendimentoIndisponivelException;
import com.example.MedDesk.model.Internacao;
import com.example.MedDesk.model.Quarto;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.function.Consumer;
import java.util.function.Predicate;

@Service
@Transactional
public class InternacaoService {

    private final QuartoService quartoService;
    private final AtendimentoService atendimentoService;

    public InternacaoService(QuartoService quartoService,
                             AtendimentoService atendimentoService) {
        this.quartoService = quartoService;
        this.atendimentoService = atendimentoService;
    }

    public Internacao registrar(InternacaoRequest dto) {
        Quarto quarto = quartoService.buscarPorNumero(dto.numeroQuarto());
        return atendimentoService.registrar(dto.pacienteId(), dto.profissionalId(),
            (paciente, profissional) -> {
                Predicate<Internacao> doPaciente = i -> i.getPaciente().getId().equals(paciente.getId());
                if (!atendimentoService.listarPorTipo(Internacao.class, doPaciente.and((Internacao internacao) -> internacao.isAtiva())).isEmpty()) {
                    throw new AtendimentoIndisponivelException("O paciente " + paciente.getNome() + " já possui uma internação ativa");
                }

                Internacao internacao = new Internacao(paciente, profissional, quarto, dto.dataPrevistaAlta());
                if (dto.observacoes() != null && !dto.observacoes().isBlank()) {
                    internacao.registrarObservacoes(dto.observacoes());
                    atendimentoService.registrarNoHistorico(internacao, "Internação: " + internacao.getObservacoes());
                }
                return internacao;
            });
    }

    public List<Internacao> listar(Boolean ativas, Integer numeroQuarto) {
        Predicate<Internacao> filtro = i -> ativas == null || ativas == i.isAtiva();
        if (numeroQuarto != null) {
            filtro = filtro.and(i -> i.getQuarto().getNumeroIdentificacao() == numeroQuarto);
        }
        return atendimentoService.listarPorTipo(Internacao.class, filtro);
    }

    public Internacao buscarPorId(UUID id) {
        return atendimentoService.buscarPorId(Internacao.class, id, "Internação");
    }

    public Internacao registrarAlta(UUID id) {
        return alterar(id, i -> {
            i.registrarAlta();
            atendimentoService.registrarNoHistorico(i, "Alta da internação no quarto " + i.getQuarto().getNumeroIdentificacao());
        });
    }

    public Internacao registrarObservacoes(UUID id, String observacao) {
        return alterar(id, i -> {
            i.registrarObservacoes(observacao);
            atendimentoService.registrarNoHistorico(i, "Internação: " + i.getObservacoes());
        });
    }

    private Internacao alterar(UUID id, Consumer<Internacao> acao) {
        return atendimentoService.alterar(Internacao.class, id, "Internação", acao);
    }
}