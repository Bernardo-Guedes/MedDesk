package com.example.MedDesk.dto;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;

public record ReagendamentoRequest(
        @NotNull LocalDate data,
        @NotNull LocalTime horario
) {
}