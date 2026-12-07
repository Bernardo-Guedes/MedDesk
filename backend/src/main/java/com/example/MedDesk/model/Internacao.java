package com.example.MedDesk.model;

import com.example.MedDesk.exception.QuartoSemVagasException;
import com.example.MedDesk.exception.RegraNegocioException;
import com.example.MedDesk.model.enums.ModalidadeAtendimento;
import com.example.MedDesk.model.enums.StatusInternacao;

import jakarta.persistence.Entity;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "internacoes")
public class Internacao extends Atendimento {

    @ManyToOne(optional = false)
    @JoinColumn(name = "quarto_numero", nullable = false)
    private Quarto quarto;

    private LocalDate dataPrevistaAlta;
    private LocalDate dataEfetivaAlta;

    protected Internacao() {
    }

    public Internacao(Paciente paciente, ProfissionalSaude profissionalSaude,
                      Quarto quarto, LocalDate dataPrevistaAlta) {
        super(paciente, profissionalSaude, LocalDate.now(), LocalTime.now().withSecond(0).withNano(0));
        this.quarto = quarto;
        this.dataPrevistaAlta = dataPrevistaAlta;
        validar();
        quarto.adicionarPaciente(paciente);
    }

    @Override
    public void validar() {
        validarDadosComuns();
        if (quarto == null) {
            throw new RegraNegocioException("A internação deve estar associada a um quarto");
        }
        if (!quarto.possuiVagas()) {
            throw new QuartoSemVagasException("O quarto " + quarto.getNumeroIdentificacao() + " não está disponível");
        }
        if (dataPrevistaAlta == null || dataPrevistaAlta.isBefore(getData())) {
            throw new RegraNegocioException("A data prevista de alta é obrigatória e não pode ser anterior à data de entrada");
        }
    }

    public void registrarAlta() {
        if (dataEfetivaAlta != null) {
            throw new RegraNegocioException("A alta desta internação já foi registrada em " + dataEfetivaAlta);
        }
        this.dataEfetivaAlta = LocalDate.now();
        quarto.removerPaciente(getPaciente());
    }

    public boolean isAtiva() {
        return dataEfetivaAlta == null;
    }

    @Override
    public ModalidadeAtendimento getModalidade() {
        return ModalidadeAtendimento.INTERNACAO;
    }

    @Override
    public String getSituacao() {
        return (isAtiva() ? StatusInternacao.ATIVA : StatusInternacao.ALTA).name();
    }

    @Override
    public boolean ocupaAgenda() {
        return false;
    }

    @Override
    public String exibirInformacoes() {
        return super.exibirInformacoes() + " | Quarto: " + quarto.getNumeroIdentificacao()
                + " | Alta prevista: " + dataPrevistaAlta
                + " | Alta efetiva: " + (dataEfetivaAlta != null ? dataEfetivaAlta : "-");
    }

    public Quarto getQuarto() { return quarto; }
    public LocalDate getDataEntrada() { return getData(); }
    public LocalDate getDataPrevistaAlta() { return dataPrevistaAlta; }
    public LocalDate getDataEfetivaAlta() { return dataEfetivaAlta; }
}