package com.example.MedDesk.dto;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

import com.example.MedDesk.model.enums.Especialidade;

public record EncaminhamentoRequest(
        @NotNull UUID consultaOrigemId,
        @NotNull UUID especialistaId,
        @NotNull Especialidade especialidade,
        @NotNull LocalDate data,
        @NotNull LocalTime horario
) {
}