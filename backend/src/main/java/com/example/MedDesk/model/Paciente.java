package com.example.MedDesk.model;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "pacientes")
public class Paciente {
    
    @Id
    @Column(updatable = false, nullable = false)
    private UUID id;

    @Column(nullable = false)
    private String nome;

    @Column(nullable = false, unique = true, length = 11)
    private String cpf;

    @Column(nullable = false)
    private LocalDate dataNascimento;

    private String telefone;
    private String endereco;
    private String email;

    @OneToOne(cascade = CascadeType.ALL, orphanRemoval = true, optional = false)
    @JoinColumn(name = "historico_id", nullable = false, unique = true)
    private HistoricoMedico historicoMedico;

    protected Paciente(){
    }

    public Paciente(String nome, String cpf, LocalDate dataNascimento,
                    String telefone, String endereco, String email) {
        this.id = UUID.randomUUID();
        this.historicoMedico = new HistoricoMedico();
        setNome(nome);
        setCpf(cpf);
        setDataNascimento(dataNascimento);
        setTelefone(telefone);
        setEndereco(endereco);
        setEmail(email);
    }

    public static String normalizarCpf(String cpf) {
        return cpf == null ? "" : cpf.replaceAll("\\D", "");
    }

    public String exibirInformacoes() {
        return "Paciente: " + nome + " | CPF: " + cpf + " | Nascimento: " + dataNascimento
                + " | Telefone: " + telefone + " | E-mail: " + email + " | Endereço: " + endereco;
    }

    public UUID getId() { return id; }
    public String getNome() { return nome; }
    public String getCpf() { return cpf; }
    public LocalDate getDataNascimento() { return dataNascimento; }
    public String getTelefone() { return telefone; }
    public String getEndereco() { return endereco; }
    public String getEmail() { return email; }

    @JsonIgnore
    public HistoricoMedico getHistoricoMedico() { return historicoMedico; }


    public void setNome(String nome) {
        this.nome = Validacoes.textoObrigatorio(nome, "O nome do paciente é obrigatório");
    }

    public void setCpf(String cpf) {
        String somenteDigitos = normalizarCpf(cpf);
        if (somenteDigitos.length() != 11) {
            throw new IllegalArgumentException("O CPF deve conter 11 dígitos");
        }
        this.cpf = somenteDigitos;
    }

    public void setDataNascimento(LocalDate dataNascimento) {
        if (dataNascimento == null || dataNascimento.isAfter(LocalDate.now())) {
            throw new IllegalArgumentException("A data de nascimento é obrigatória e não pode ser futura");
        }
        this.dataNascimento = dataNascimento;
    }

    public void setTelefone(String telefone) {
        this.telefone = Validacoes.telefone(telefone); 
    }

    public void setEndereco(String endereco) {
        this.endereco = Validacoes.textoObrigatorio(endereco, "O endereço é obrigatório."); 
    }

    public void setEmail(String email) {
        this.email = Validacoes.email(email); 
    }
}
