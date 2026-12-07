package com.example.MedDesk.model;

public final class Validacoes {

    private static final String REGEX_TELEFONE = "^(\\+55\\s?)?\\(?\\d{2}\\)?\\s?\\d{4,5}-?\\d{4}$";
    private static final String REGEX_EMAIL = "^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$";

    private Validacoes() {
    }

    public static String textoObrigatorio(String valor, String mensagem) {
        if (valor == null || valor.isBlank()) {
            throw new IllegalArgumentException(mensagem);
        }
        return valor.trim();
    }

    public static String telefone(String telefone) {
        String valor = textoObrigatorio(telefone, "O telefone é obrigatório.");
        if (!valor.matches(REGEX_TELEFONE)) {
            throw new IllegalArgumentException("O telefone informado é inválido.");
        }
        return valor;
    }

    public static String email(String email) {
        String valor = textoObrigatorio(email, "O e-mail é obrigatório.");
        if (!valor.matches(REGEX_EMAIL)) {
            throw new IllegalArgumentException("O e-mail informado é inválido.");
        }
        return valor;
    }
}