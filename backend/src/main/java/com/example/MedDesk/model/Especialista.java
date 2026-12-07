package com.example.MedDesk.model;

import com.example.MedDesk.model.enums.Especialidade;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;

@Entity
@Table(name = "especialistas")
public class Especialista extends ProfissionalSaude {

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Especialidade especialidade;

    protected Especialista() {
    }

    public Especialista(String nome, String registroProfissional, String telefone, String email,
                        Especialidade especialidade) {
        super(nome, registroProfissional, telefone, email);
        setEspecialidade(especialidade);
    }

    public boolean atuaEm(Especialidade especialidadeSolicitada) {
        return especialidade == especialidadeSolicitada;
    }

    @Override
    public String exibirInformacoes() {
        return super.exibirInformacoes() + " | Especialidade: " + especialidade;
    }

    public Especialidade getEspecialidade() { return especialidade; }

    public void setEspecialidade(Especialidade especialidade) {
        if (especialidade == null) {
            throw new IllegalArgumentException("A especialidade é obrigatória para o especialista");
        }
        this.especialidade = especialidade;
    }
}
