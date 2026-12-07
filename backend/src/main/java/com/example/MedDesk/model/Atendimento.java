package com.example.MedDesk.model;

import com.example.MedDesk.exception.RegraNegocioException;
import com.example.MedDesk.model.enums.ModalidadeAtendimento;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.UUID;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, include = JsonTypeInfo.As.PROPERTY, property = "modalidade")
@JsonSubTypes({
        @JsonSubTypes.Type(value = ConsultaRotina.class, name = "CONSULTA_ROTINA"),
        @JsonSubTypes.Type(value = ConsultaEspecializada.class, name = "CONSULTA_ESPECIALIZADA"),
        @JsonSubTypes.Type(value = Emergencia.class, name = "EMERGENCIA"),
        @JsonSubTypes.Type(value = ProcedimentoCirurgico.class, name = "PROCEDIMENTO_CIRURGICO"),
        @JsonSubTypes.Type(value = Internacao.class, name = "INTERNACAO")
})

@Entity
@Table(name = "atendimentos")
@Inheritance(strategy = InheritanceType.JOINED)
public abstract class Atendimento {

    public static final int DURACAO_PADRAO_MINUTOS = 30;

    @Id
    @Column(updatable = false, nullable = false)
    private UUID id;

    @ManyToOne
    @JoinColumn(name = "paciente_id")
    private Paciente paciente;

    @ManyToOne
    @JoinColumn(name = "profissional_id")
    private ProfissionalSaude profissionalSaude;
    
    @Column(nullable = false)
    private LocalDate data;

    @Column(nullable = false)
    private LocalTime horario;

    @Column(length = 2000)
    private String observacoes;

    protected Atendimento() {
    }

    protected Atendimento(Paciente paciente, ProfissionalSaude profissionalSaude,
                          LocalDate data, LocalTime horario) {
        this.id = UUID.randomUUID();
        this.paciente = paciente;
        this.profissionalSaude = profissionalSaude;
        this.data = data;
        this.horario = horario;
    }

    public abstract void validar();

    @JsonIgnore
    public abstract ModalidadeAtendimento getModalidade();

    public abstract String getSituacao();

    @JsonIgnore
    public abstract boolean ocupaAgenda();

    public int getDuracaoMinutos() {
        return DURACAO_PADRAO_MINUTOS;
    }

    @JsonIgnore
    public LocalDateTime getInicio() {
        return LocalDateTime.of(data, horario);
    }

    @JsonIgnore
    public LocalDateTime getFim() {
        return getInicio().plusMinutes(getDuracaoMinutos());
    }

    public boolean conflitaCom(Atendimento outro) {
        return outro != null && conflitaCom(outro.getInicio(), outro.getFim());
    }

    public boolean conflitaCom(LocalDateTime inicio, LocalDateTime fim) {
        return getInicio().isBefore(fim) && inicio.isBefore(getFim());
    }

    public String exibirInformacoes() {
        return getClass().getSimpleName() + " em " + data + " às " + horario
                + " | Paciente: " + (paciente != null ? paciente.getNome() : "-")
                + " | Profissional: " + (profissionalSaude != null ? profissionalSaude.getNome() : "-")
                + " | Situação: " + getSituacao()
                + " | Observações: " + (observacoes != null ? observacoes : "-");
    }

    public void registrarObservacoes(String observacoes) {
        this.observacoes = Validacoes.textoObrigatorio(observacoes, "As observações não podem ser vazias");
    }

    protected void validarDadosComuns() {
        if (paciente == null) {
            throw new RegraNegocioException("O atendimento deve estar associado a um paciente");
        }
        if (profissionalSaude == null) {
            throw new RegraNegocioException("O atendimento deve estar associado a um profissional de saúde");
        }
        if (data == null || horario == null) {
            throw new IllegalArgumentException("Data e horário do atendimento são obrigatórios");
        }
    }

    public UUID getId() { return id; }
    public Paciente getPaciente() { return paciente; }
    public ProfissionalSaude getProfissionalSaude() { return profissionalSaude; }
    public LocalDate getData() { return data; }
    public LocalTime getHorario() { return horario; }
    public String getObservacoes() { return observacoes; }
    
    protected void setData(LocalDate data) { this.data = data; }
    protected void setHorario(LocalTime horario) { this.horario = horario; }
}
