package com.example.MedDesk.model;

import com.example.MedDesk.exception.ProfissionalIncompativelException;
import com.example.MedDesk.model.enums.Especialidade;
import com.example.MedDesk.model.enums.ModalidadeAtendimento;
import com.example.MedDesk.model.enums.StatusConsulta;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;

import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "consultas_rotinas")
public class ConsultaRotina extends Consulta {

    private String motivo;

    protected ConsultaRotina() {
    }

    public ConsultaRotina(Paciente paciente, ProfissionalSaude profissionalSaude,
                          LocalDate data, LocalTime horario, String motivo) {
        super(paciente, profissionalSaude, data, horario);
        this.motivo = motivo;
        validar();
    }

    public ConsultaEspecializada encaminhar(ProfissionalSaude especialista, Especialidade especialidade,
                                            LocalDate data, LocalTime horario) {
        exigirStatus("encaminhar", StatusConsulta.EM_ATENDIMENTO, StatusConsulta.CONCLUIDA);
        return new ConsultaEspecializada(this, especialista, especialidade, data, horario);
    }

    @Override
    public void validar() {
        validarDadosComuns();
        this.motivo = Validacoes.textoObrigatorio(motivo, "O motivo da consulta de rotina é obrigatório");
        if (!(getProfissionalSaude() instanceof ClinicoGeral)) {
            throw new ProfissionalIncompativelException("Consultas de rotina devem ser realizadas por um clínico geral");
        }
    }

    @Override
    public ModalidadeAtendimento getModalidade() {
        return ModalidadeAtendimento.CONSULTA_ROTINA;
    }

    @Override
    public String exibirInformacoes() {
        return super.exibirInformacoes() + " | Motivo: " + motivo;
    }

    public String getMotivo() { return motivo; }
}
