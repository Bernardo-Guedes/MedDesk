package com.example.MedDesk.model;

import com.example.MedDesk.exception.RecursoNaoEncontradoException;
import com.example.MedDesk.exception.RegraNegocioException;

import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderColumn;
import jakarta.persistence.Table;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "historicos")
public class HistoricoMedico {

    @Id
    @Column(updatable = false, nullable = false)
    private UUID id;

    @OneToMany
    @JoinTable(name = "historico_atendimentos",
            joinColumns = @JoinColumn(name = "historico_id"),
            inverseJoinColumns = @JoinColumn(name = "atendimento_id"))
    private List<Atendimento> atendimentos = new ArrayList<>();

    @ElementCollection
    @CollectionTable(name = "historico_informacoes", joinColumns = @JoinColumn(name = "historico_id"))
    @OrderColumn(name = "ordem")
    @Column(name = "informacao", length = 2000)
    private List<String> informacoesRelevantes = new ArrayList<>();

    public HistoricoMedico() {
        this.id = UUID.randomUUID();
    }

    public List<Atendimento> consultarHistorico() {
        List<Atendimento> ordenados = new ArrayList<>(atendimentos);
        ordenados.sort(Comparator.comparing((Atendimento a) -> a.getData())
                .thenComparing(a -> a.getHorario()));
        return Collections.unmodifiableList(ordenados);
    }

    public void adicionarAtendimento(Atendimento atendimento) {
        if (atendimento == null) {
            throw new RegraNegocioException("Atendimento inválido");
        }
        if (possuiAtendimento(atendimento.getId())) {
            throw new RegraNegocioException("Atendimento já registrado no histórico");
        }
        atendimentos.add(atendimento);
    }

    public Atendimento buscarAtendimento(UUID id) {
        return atendimentos.stream()
                .filter(a -> a.getId().equals(id))
                .findFirst()
                .orElseThrow(() -> new RecursoNaoEncontradoException("Atendimento não encontrado no histórico"));
    }

    public boolean possuiAtendimento(UUID id) {
        return atendimentos.stream().anyMatch(a -> a.getId().equals(id));
    }

    public boolean isVazio() {
        return atendimentos.isEmpty();
    }

    public void adicionarInformacaoRelevante(String informacao) {
        if (informacao == null || informacao.isBlank()) {
            throw new RegraNegocioException("A informação relevante não pode ser vazia");
        }
        informacoesRelevantes.add(informacao.trim());
    }


    public UUID getId() { return id; }

    public List<Atendimento> getAtendimentos() { return consultarHistorico(); }

    public List<String> getInformacoesRelevantes() {
        return Collections.unmodifiableList(informacoesRelevantes);
    }
}
