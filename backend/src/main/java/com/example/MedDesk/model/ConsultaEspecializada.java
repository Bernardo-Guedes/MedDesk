package com.example.MedDesk.model;

import com.example.MedDesk.exception.ProfissionalIncompativelException;
import com.example.MedDesk.exception.RegraNegocioException;
import com.example.MedDesk.model.enums.Especialidade;
import com.example.MedDesk.model.enums.ModalidadeAtendimento;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "consultas_especializadas")
public class ConsultaEspecializada extends Consulta {

    @ManyToOne
    @JoinColumn(name = "consulta_origem_id")
    private ConsultaRotina consultaOrigem;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Especialidade especialidade;

    protected ConsultaEspecializada() {
    }

    ConsultaEspecializada(ConsultaRotina origem, ProfissionalSaude especialista, Especialidade especialidade,
                        LocalDate data, LocalTime horario) {
        super(pacienteDe(origem), especialista, data, horario);
        this.consultaOrigem = origem;
        this.especialidade = especialidade;
        validar();
    }

    private static Paciente pacienteDe(ConsultaRotina origem) {
        if (origem == null) {
            throw new RegraNegocioException("A consulta especializada deve ter origem em uma consulta de rotina");
        }
        return origem.getPaciente();
    }

    @Override
    public void validar() {
        validarDadosComuns();
        if (especialidade == null) {
            throw new IllegalArgumentException("A especialidade da consulta é obrigatória");
        }
        if (!(getProfissionalSaude() instanceof Especialista especialista)) {
            throw new ProfissionalIncompativelException("Consultas especializadas devem ser realizadas por um especialista");
        }
        if (!especialista.atuaEm(especialidade)) {
            throw new ProfissionalIncompativelException("O especialista atua em " + especialista.getEspecialidade()
                    + " e não pode atender uma consulta de " + especialidade);
        }
    }

    @Override
    public ModalidadeAtendimento getModalidade() {
        return ModalidadeAtendimento.CONSULTA_ESPECIALIZADA;
    }

    @Override
    public String exibirInformacoes() {
        return super.exibirInformacoes() + " | Especialidade: " + especialidade;
    }

    public ConsultaRotina getConsultaOrigem() { return consultaOrigem; }
    public Especialidade getEspecialidade() { return especialidade; }
}
