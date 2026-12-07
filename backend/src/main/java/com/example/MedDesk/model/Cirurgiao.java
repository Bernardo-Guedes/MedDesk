package com.example.MedDesk.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "cirurgioes")
public class Cirurgiao extends ProfissionalSaude {

    private String atuacaoCirurgica;

    protected Cirurgiao() {
    }

    public Cirurgiao(String nome, String registroProfissional, String telefone, String email,
                     String atuacaoCirurgica) {
        super(nome, registroProfissional, telefone, email);
        setAtuacaoCirurgica(atuacaoCirurgica);
    }

    @Override
    public String exibirInformacoes() {
        return super.exibirInformacoes() + " | Atuação cirúrgica: " + atuacaoCirurgica;
    }

    public String getAtuacaoCirurgica() { return atuacaoCirurgica; }

    public void setAtuacaoCirurgica(String atuacaoCirurgica) {
        this.atuacaoCirurgica = Validacoes.textoObrigatorio(atuacaoCirurgica, "A atuação cirúrgica é obrigatória para o cirurgião");
    }
}
