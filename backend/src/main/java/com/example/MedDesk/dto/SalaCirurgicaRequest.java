package com.example.MedDesk.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record SalaCirurgicaRequest(
        @NotNull @Min(1) Integer numero,
        @NotNull @Min(0) Integer andar
) {
}