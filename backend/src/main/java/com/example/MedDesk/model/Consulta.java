package com.example.MedDesk.model;

import com.example.MedDesk.exception.RegraNegocioException;
import com.example.MedDesk.model.enums.StatusConsulta;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Arrays;

@Entity
@Table(name = "consultas")
public abstract class Consulta extends Atendimento{

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatusConsulta statusConsulta;

    protected Consulta() {
    }

    public Consulta(Paciente paciente, ProfissionalSaude profissional,
                               LocalDate data, LocalTime horario) {
        super(paciente, profissional, data, horario);
        validarDadosComuns();
        this.statusConsulta = StatusConsulta.AGENDADA;
    }

    public void confirmar() {
        exigirStatus("confirmar", StatusConsulta.AGENDADA);
        this.statusConsulta = StatusConsulta.CONFIRMADA;
    }

    public void iniciar() {
        exigirStatus("iniciar", StatusConsulta.AGENDADA, StatusConsulta.CONFIRMADA);
        this.statusConsulta = StatusConsulta.EM_ATENDIMENTO;
    }

    public void concluir() {
        exigirStatus("concluir", StatusConsulta.EM_ATENDIMENTO);
        this.statusConsulta = StatusConsulta.CONCLUIDA;
    }

    public void cancelar() {
        exigirStatus("cancelar", StatusConsulta.AGENDADA, StatusConsulta.CONFIRMADA);
        this.statusConsulta = StatusConsulta.CANCELADA;
    }

    public void informarAusencia() {
        exigirStatus("registrar ausência", StatusConsulta.AGENDADA, StatusConsulta.CONFIRMADA);
        this.statusConsulta = StatusConsulta.NAO_COMPARECEU;
    }

    public void reagendar(LocalDate novaData, LocalTime novoHorario) {
        exigirStatus("reagendar", StatusConsulta.AGENDADA, StatusConsulta.CONFIRMADA,
                StatusConsulta.CANCELADA, StatusConsulta.NAO_COMPARECEU);
        if (novaData == null || novoHorario == null) {
            throw new IllegalArgumentException("Nova data e novo horário são obrigatórios");
        }
        setData(novaData);
        setHorario(novoHorario);
        this.statusConsulta = StatusConsulta.AGENDADA;
    }

    @Override
    public void registrarObservacoes(String observacoes) {
        exigirStatus("registrar observações", StatusConsulta.EM_ATENDIMENTO, StatusConsulta.CONCLUIDA);
        super.registrarObservacoes(observacoes);
    }

    protected void exigirStatus(String acao, StatusConsulta... permitidos) {
        if (!Arrays.asList(permitidos).contains(statusConsulta)) {
            throw new RegraNegocioException("Não é possível " + acao + ": a consulta está com status " + statusConsulta);
        }
    }

    @Override
    public String getSituacao() {
        return statusConsulta.name();
    }

    @Override
    public boolean ocupaAgenda() {
        return statusConsulta != StatusConsulta.CANCELADA && statusConsulta != StatusConsulta.NAO_COMPARECEU;
    }

    public StatusConsulta getStatusConsulta() { return statusConsulta; }
}
