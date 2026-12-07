package com.example.MedDesk.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "salas_cirurgicas")
public class SalaCirurgica {

    @Id
    @Column(name = "numero", updatable = false, nullable = false)
    private int numero;

    private int andar;

    protected SalaCirurgica() {
    }

    public SalaCirurgica(int numero, int andar) {
        if (numero <= 0) {
            throw new IllegalArgumentException("O número da sala cirúrgica deve ser positivo");
        }
        this.numero = numero;
        setAndar(andar);
    }

    public String exibirInformacoes() {
        return "Sala cirúrgica " + numero + " | Andar: " + andar;
    }

    public int getNumero() { return numero; }
    public int getAndar() { return andar; }

    public void setAndar(int andar) {
        if (andar < 0) {
            throw new IllegalArgumentException("O andar não pode ser negativo");
        }
        this.andar = andar;
    }
}