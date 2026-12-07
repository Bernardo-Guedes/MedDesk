package com.example.MedDesk.model.interfaces;

import java.util.List;

@FunctionalInterface
public interface CalculadoraIndicadores<T> {

    long calcular(List<T> lista);

    static <T> CalculadoraIndicadores<T> contagem() {
        return lista -> lista.size();
    }
}