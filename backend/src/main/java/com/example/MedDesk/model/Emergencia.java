package com.example.MedDesk.model;

import com.example.MedDesk.exception.RegraNegocioException;
import com.example.MedDesk.model.enums.ModalidadeAtendimento;
import com.example.MedDesk.model.enums.Prioridade;
import com.example.MedDesk.model.enums.StatusEmergencia;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;

import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "emergencias")
public class Emergencia extends Atendimento {

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Prioridade prioridade;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatusEmergencia statusEmergencia;

    protected Emergencia() {
    }

    public Emergencia(Paciente paciente, ProfissionalSaude profissionalSaude, Prioridade prioridade) {
        super(paciente, profissionalSaude, LocalDate.now(), LocalTime.now().withSecond(0).withNano(0));
        this.prioridade = prioridade;
        this.statusEmergencia = StatusEmergencia.AGUARDANDO_AVALIACAO;
        validar();
    }

    @Override
    public void validar() {
        validarDadosComuns();
        if (prioridade == null) {
            throw new IllegalArgumentException("A classificação de prioridade é obrigatória no atendimento de emergência");
        }
    }

    public void iniciar() {
        if (statusEmergencia != StatusEmergencia.AGUARDANDO_AVALIACAO) {
            throw new RegraNegocioException("Só é possível iniciar uma emergência que aguarda avaliação (status atual: "
                    + statusEmergencia + ")");
        }
        this.statusEmergencia = StatusEmergencia.INICIADO;
    }

    public void concluir() {
        if (statusEmergencia != StatusEmergencia.INICIADO) {
            throw new RegraNegocioException("Só é possível concluir uma emergência já iniciada (status atual: "
                    + statusEmergencia + ")");
        }
        this.statusEmergencia = StatusEmergencia.CONCLUIDO;
    }

    @Override
    public ModalidadeAtendimento getModalidade() {
        return ModalidadeAtendimento.EMERGENCIA;
    }

    @Override
    public String getSituacao() {
        return statusEmergencia.name();
    }

    @Override
    public boolean ocupaAgenda() {
        return statusEmergencia != StatusEmergencia.CONCLUIDO;
    }

    @Override
    public String exibirInformacoes() {
        return super.exibirInformacoes() + " | Prioridade: " + prioridade;
    }

    public Prioridade getPrioridade() { return prioridade; }
    public StatusEmergencia getStatusEmergencia() { return statusEmergencia; }
}
