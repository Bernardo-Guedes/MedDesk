package com.example.MedDesk.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;

@Entity
@Table(name = "clinicos_gerais")
public class ClinicoGeral extends ProfissionalSaude {

    protected ClinicoGeral() {
    }

    public ClinicoGeral(String nome, String registroProfissional, String telefone, String email) {
        super(nome, registroProfissional, telefone, email);
    }
}
