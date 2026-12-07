package com.example.MedDesk.model;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Inheritance;
import jakarta.persistence.InheritanceType;
import jakarta.persistence.Table;

import java.util.UUID;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, include = JsonTypeInfo.As.PROPERTY, property = "categoria")
@JsonSubTypes({
        @JsonSubTypes.Type(value = ClinicoGeral.class, name = "CLINICO_GERAL"),
        @JsonSubTypes.Type(value = Especialista.class, name = "ESPECIALISTA"),
        @JsonSubTypes.Type(value = Cirurgiao.class, name = "CIRURGIAO")
})

@Entity
@Table(name = "profissionais")
@Inheritance(strategy = InheritanceType.JOINED)
public abstract class ProfissionalSaude {

    @Id
    @Column(updatable = false, nullable = false)
    private UUID id;

    @Column(nullable = false)
    private String nome;

    @Column(nullable = false, unique = true)
    private String registroProfissional;

    private String telefone;
    private String email;

    protected ProfissionalSaude() {
    }

    protected ProfissionalSaude(String nome, String registroProfissional, String telefone, String email) {
        this.id = UUID.randomUUID();
        setNome(nome);
        setRegistroProfissional(registroProfissional);
        setTelefone(telefone);
        setEmail(email);
    }

    public String exibirInformacoes() {
        return getClass().getSimpleName() + ": " + nome + " | Registro: " + registroProfissional
                + " | Telefone: " + telefone + " | E-mail: " + email;
    }

    public UUID getId() { return id; }
    public String getNome() { return nome; }
    public String getRegistroProfissional() { return registroProfissional; }
    public String getTelefone() { return telefone; }
    public String getEmail() { return email; }

    public void setNome(String nome) {
        this.nome = Validacoes.textoObrigatorio(nome, "O nome do profissional é obrigatório");
    }

    public void setRegistroProfissional(String registroProfissional) {
        this.registroProfissional = Validacoes.textoObrigatorio(registroProfissional, "O registro profissional é obrigatório");
    }

    public void setTelefone(String telefone) {
        this.telefone = Validacoes.telefone(telefone); 
    }

    public void setEmail(String email) {
        this.email = Validacoes.email(email); 
    }
}
