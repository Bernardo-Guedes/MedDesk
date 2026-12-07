package com.example.MedDesk.util;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.function.Predicate;

import org.springframework.stereotype.Component;
import com.example.MedDesk.model.interfaces.CalculadoraIndicadores;

@Component
public class ControleInformacao<T> {

    public List<T> filtrar(List<T> dados, Predicate<? super T> criterio){
        List<T> dadosFiltrados = new ArrayList<>();
        for(T t : dados){
            if(criterio.test(t)){
                dadosFiltrados.add(t);
            }
        }
        return dadosFiltrados;
    } 

    public <E extends T> List<E> ordenar(List<E> dados, Comparator<? super E> criterio) {
        return dados.stream()
                .sorted(criterio)
                .toList();
    }

    public Optional<T> buscarPrimeiro(List<T> dados, Predicate<? super T> criterio) {
        return filtrar(dados, criterio).stream().findFirst();
    }

    public boolean existe(List<T> dados, Predicate<? super T> criterio) {
        return buscarPrimeiro(dados, criterio).isPresent();
    }

    public <K> Map<K, Long> agrupar(List<T> dados, Function<? super T, K> chave, CalculadoraIndicadores<T> calculo) {
        Map<K, List<T>> grupos = new LinkedHashMap<>();
        for (T t : dados) {
            grupos.computeIfAbsent(chave.apply(t), k -> new ArrayList<>()).add(t);
        }
        Map<K, Long> resultado = new LinkedHashMap<>();
        grupos.forEach((k, lista) -> resultado.put(k, calculo.calcular(lista)));
        return resultado;
    }
    
    
}