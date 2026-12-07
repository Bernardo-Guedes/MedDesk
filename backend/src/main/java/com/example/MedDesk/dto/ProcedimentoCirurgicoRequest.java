package com.example.MedDesk.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

public record ProcedimentoCirurgicoRequest(
        @NotNull UUID pacienteId,
        @NotNull UUID cirurgiaoId,
        @NotNull Integer numeroSalaCirurgica,
        @NotNull LocalDate data,
        @NotNull LocalTime horario,
        @NotNull @Min(1) Integer duracaoPrevistaMinutos,
        @NotBlank String descricao,
        @NotBlank String tipo
) {
}