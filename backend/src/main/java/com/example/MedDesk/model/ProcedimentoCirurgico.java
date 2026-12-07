package com.example.MedDesk.model;

import com.example.MedDesk.exception.ProfissionalIncompativelException;
import com.example.MedDesk.exception.RegraNegocioException;
import com.example.MedDesk.model.enums.ModalidadeAtendimento;
import com.example.MedDesk.model.enums.StatusProcedimentoCirurgico;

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
@Table(name = "procedimentos_cirurgicos")
public class ProcedimentoCirurgico extends Atendimento{

    private String descricao;
    private String tipo;

    @Column(length = 2000)
    private String observacoesPreOperatorias;

    @Column(length = 2000)
    private String observacoesPosOperatorias;

    @Column(nullable = false)
    private int duracaoPrevistaMinutos;

    @ManyToOne(optional = false)
    @JoinColumn(name = "sala_cirurgica_numero", nullable = false)
    private SalaCirurgica salaCirurgica;

    private LocalDate dataEfetiva;
    private LocalTime horarioEfetivo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatusProcedimentoCirurgico statusProcedimentoCirurgico;

    protected ProcedimentoCirurgico() {
    }

    public ProcedimentoCirurgico(Paciente paciente, ProfissionalSaude profissionalSaude, SalaCirurgica salaCirurgica,
                          LocalDate data, LocalTime horario, int duracaoPrevistaMinutos,
                          String descricao, String tipo) {
        super(paciente, profissionalSaude, data, horario);
        this.salaCirurgica = salaCirurgica;
        this.duracaoPrevistaMinutos = duracaoPrevistaMinutos;
        this.descricao = descricao;
        this.tipo = tipo;
        this.statusProcedimentoCirurgico = StatusProcedimentoCirurgico.AGENDADO;
        validar();
    }
    
    @Override
    public void validar() {
        validarDadosComuns();
        if (!(getProfissionalSaude() instanceof Cirurgiao)) {
            throw new ProfissionalIncompativelException("Procedimentos cirúrgicos devem ser realizados por um cirurgião");
        }
        if (salaCirurgica == null) {
            throw new RegraNegocioException("O procedimento cirúrgico deve ter uma sala cirúrgica reservada");
        }
        if (duracaoPrevistaMinutos <= 0) {
            throw new IllegalArgumentException("A duração prevista do procedimento deve ser maior que zero");
        }
        this.descricao = Validacoes.textoObrigatorio(descricao, "A descrição do procedimento é obrigatória");
        this.tipo = Validacoes.textoObrigatorio(tipo, "O tipo de cirurgia é obrigatório");
    }

    public void registrarObservacaoPre(String observacao) {
        if (statusProcedimentoCirurgico != StatusProcedimentoCirurgico.AGENDADO) {
            throw new RegraNegocioException("Observações pré-operatórias só podem ser registradas antes do início do procedimento");
        }
        this.observacoesPreOperatorias = Validacoes.textoObrigatorio(observacao, "A observação não pode ser vazia");
    }

    public void registrarObservacaoPos(String observacao) {
        if (statusProcedimentoCirurgico != StatusProcedimentoCirurgico.CONCLUIDO) {
            throw new RegraNegocioException("Observações pós-operatórias só podem ser registradas após a conclusão do procedimento");
        }
        this.observacoesPosOperatorias = Validacoes.textoObrigatorio(observacao, "A observação não pode ser vazia");
    }

    public void iniciar() {
        if (statusProcedimentoCirurgico != StatusProcedimentoCirurgico.AGENDADO) {
            throw new RegraNegocioException("Só é possível iniciar um procedimento agendado (status atual: "
                    + statusProcedimentoCirurgico + ")");
        }
        this.dataEfetiva = LocalDate.now();
        this.horarioEfetivo = LocalTime.now().withSecond(0).withNano(0);
        this.statusProcedimentoCirurgico = StatusProcedimentoCirurgico.EM_ANDAMENTO;
    }

    public void concluir() {
        if (statusProcedimentoCirurgico != StatusProcedimentoCirurgico.EM_ANDAMENTO) {
            throw new RegraNegocioException("Não é possível concluir um procedimento que não foi iniciado (status atual: "
                    + statusProcedimentoCirurgico + ")");
        }
        this.statusProcedimentoCirurgico = StatusProcedimentoCirurgico.CONCLUIDO;
    }

    public void cancelar() {
        if (statusProcedimentoCirurgico != StatusProcedimentoCirurgico.AGENDADO) {
            throw new RegraNegocioException("Só é possível cancelar um procedimento agendado (status atual: "
                    + statusProcedimentoCirurgico + ")");
        }
        this.statusProcedimentoCirurgico = StatusProcedimentoCirurgico.CANCELADO;
    }

    public void registrarInicioEfetivo(LocalDate data, LocalTime horario) {
        if (statusProcedimentoCirurgico != StatusProcedimentoCirurgico.EM_ANDAMENTO
                && statusProcedimentoCirurgico != StatusProcedimentoCirurgico.CONCLUIDO) {
            throw new RegraNegocioException("O início efetivo só pode ser registrado para procedimentos já iniciados");
        }
        this.dataEfetiva = data;
        this.horarioEfetivo = horario;
    }

    @Override
    public ModalidadeAtendimento getModalidade() {
        return ModalidadeAtendimento.PROCEDIMENTO_CIRURGICO;
    }

    @Override
    public String getSituacao() {
        return statusProcedimentoCirurgico.name();
    }

    @Override
    public boolean ocupaAgenda() {
        return statusProcedimentoCirurgico != StatusProcedimentoCirurgico.CANCELADO;
    }

    @Override
    public int getDuracaoMinutos() {
        return duracaoPrevistaMinutos;
    }

    public boolean reservaSala(SalaCirurgica sala) {
        return ocupaAgenda() && salaCirurgica != null && sala != null
                && salaCirurgica.getNumero() == sala.getNumero();
    }

    @Override
    public String exibirInformacoes() {
        return super.exibirInformacoes() + " | Procedimento: " + descricao + " (" + tipo + ")"
                + " | Sala: " + (salaCirurgica != null ? salaCirurgica.getNumero() : "-");
    }


    public String getDescricao() { return descricao; }
    public String getTipo() { return tipo; }
    public String getObservacoesPreOperatorias() { return observacoesPreOperatorias; }
    public String getObservacoesPosOperatorias() { return observacoesPosOperatorias; }
    public SalaCirurgica getSalaCirurgica() { return salaCirurgica; }
    public LocalDate getDataEfetiva() { return dataEfetiva; }
    public LocalTime getHorarioEfetivo() { return horarioEfetivo; }
    public StatusProcedimentoCirurgico getStatusProcedimentoCirurgico() { return statusProcedimentoCirurgico; }
}
