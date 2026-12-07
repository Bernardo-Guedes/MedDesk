package com.example.MedDesk.service;

import com.example.MedDesk.dto.EmergenciaRequest;
import com.example.MedDesk.model.Emergencia;
import com.example.MedDesk.model.enums.Prioridade;
import com.example.MedDesk.model.enums.StatusEmergencia;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import java.util.function.Consumer;
import java.util.function.Predicate;

@Service
@Transactional
public class EmergenciaService {

    private static final Comparator<Emergencia> POR_PRIORIDADE = Comparator
            .comparing((Emergencia emergencia) -> emergencia.getPrioridade(), Comparator.<Prioridade>reverseOrder())
            .thenComparing((Emergencia emergencia) -> emergencia.getData())
            .thenComparing((Emergencia emergencia) -> emergencia.getHorario());

    private final AtendimentoService atendimentoService;

    public EmergenciaService(AtendimentoService atendimentoService) {;
        this.atendimentoService = atendimentoService;
    }

    public Emergencia registrar(EmergenciaRequest dto) {
        return atendimentoService.registrar(dto.pacienteId(), dto.profissionalId(),
            (paciente, profissional) -> new Emergencia(paciente, profissional, dto.prioridade()));
    }

    public List<Emergencia> listar(StatusEmergencia status) {
        Predicate<Emergencia> porStatus = e -> status == null || e.getStatusEmergencia() == status;
        return atendimentoService.listarPorTipo(Emergencia.class, porStatus, POR_PRIORIDADE);
    }

    public Emergencia buscarPorId(UUID id) {
        return atendimentoService.buscarPorId(Emergencia.class, id, "Atendimento de emergência");
    }

    public Emergencia iniciar(UUID id) {
        return alterar(id, (Emergencia emergencia) -> emergencia.iniciar());
    }

    public Emergencia concluir(UUID id) {
        return alterar(id, (Emergencia emergencia) -> emergencia.concluir());
    }

    public Emergencia registrarObservacoes(UUID id, String observacao) {
        return alterar(id, e -> {
            e.registrarObservacoes(observacao);
            atendimentoService.registrarNoHistorico(e, "Emergência: " + e.getObservacoes());
        });
    }

    private Emergencia alterar(UUID id, Consumer<Emergencia> acao) {
        return atendimentoService.alterar(Emergencia.class, id, "Atendimento de emergência", acao);
    }

}