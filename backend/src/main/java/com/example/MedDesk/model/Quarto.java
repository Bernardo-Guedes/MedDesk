package com.example.MedDesk.model;

import com.example.MedDesk.exception.QuartoSemVagasException;
import com.example.MedDesk.exception.RegraNegocioException;
import com.example.MedDesk.model.enums.SituacaoQuarto;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

@Entity
@Table(name = "quartos")
public class Quarto {

    @Id
    @Column(name = "numero", updatable = false, nullable = false)
    private int numeroIdentificacao;

    private int andar;
    private int capacidadeMaximaPacientes;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private SituacaoQuarto situacaoAtual;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(name = "quarto_pacientes",
            joinColumns = @JoinColumn(name = "quarto_numero"),
            inverseJoinColumns = @JoinColumn(name = "paciente_id"))
    private List<Paciente> pacientes = new ArrayList<>();

    protected Quarto() {
    }

    public Quarto(int numeroIdentificacao, int andar, int capacidadeMaximaPacientes) {
        if (numeroIdentificacao <= 0) {
            throw new IllegalArgumentException("O número de identificação do quarto deve ser positivo");
        }
        this.numeroIdentificacao = numeroIdentificacao;
        setAndar(andar);
        setCapacidadeMaximaPacientes(capacidadeMaximaPacientes);
    }

    public String exibirInformacoes() {
        return "Quarto " + numeroIdentificacao + " | Andar: " + andar
                + " | Ocupação: " + pacientes.size() + "/" + capacidadeMaximaPacientes
                + " | Situação: " + situacaoAtual;
    }

    public void adicionarPaciente(Paciente paciente) {
        if (paciente == null) {
            throw new RegraNegocioException("Paciente inválido");
        }
        if (pacientes.contains(paciente)) {
            throw new RegraNegocioException("O paciente já está neste quarto");
        }
        if (quantidadeDisponivel() <= 0) {
            throw new QuartoSemVagasException("O quarto " + numeroIdentificacao + " atingiu sua capacidade máxima");
        }
        pacientes.add(paciente);
        atualizarSituacao();
    }

    public void removerPaciente(Paciente paciente) {
        if (paciente == null || !pacientes.removeIf(p -> p.getId().equals(paciente.getId()))) {
            throw new RegraNegocioException("O paciente não está neste quarto");
        }
        atualizarSituacao();
    }

    public boolean contemPaciente(Paciente paciente) {
        return paciente != null && pacientes.stream().anyMatch(p -> p.getId().equals(paciente.getId()));
    }

    public int quantidadeDisponivel() {
        return capacidadeMaximaPacientes - pacientes.size();
    }

    public boolean possuiVagas() {
        return quantidadeDisponivel() > 0;
    }

    private void atualizarSituacao() {
        this.situacaoAtual = possuiVagas() ? SituacaoQuarto.DISPONIVEL : SituacaoQuarto.OCUPADO;
    }


    public int getNumeroIdentificacao() { return numeroIdentificacao; }
    public int getAndar() { return andar; }
    public int getCapacidadeMaximaPacientes() { return capacidadeMaximaPacientes; }
    public SituacaoQuarto getSituacaoAtual() { return situacaoAtual; }
    public List<Paciente> getPacientes() { return Collections.unmodifiableList(pacientes); }

    public int getVagasDisponiveis() {
        return capacidadeMaximaPacientes - pacientes.size();
    }

    public void setAndar(int andar) {
        if (andar < 0) {
            throw new IllegalArgumentException("O andar não pode ser negativo");
        }
        this.andar = andar;
    }

    public void setCapacidadeMaximaPacientes(int capacidadeMaximaPacientes) {
        if (capacidadeMaximaPacientes <= 0) {
            throw new IllegalArgumentException("A capacidade máxima deve ser maior que zero");
        }
        if (capacidadeMaximaPacientes < pacientes.size()) {
            throw new RegraNegocioException("A capacidade não pode ser menor que a quantidade de pacientes atualmente no quarto ("
                    + pacientes.size() + ")");
        }
        this.capacidadeMaximaPacientes = capacidadeMaximaPacientes;
        atualizarSituacao();
    }
}

