package com.example.MedDesk.dto;

import java.util.UUID;

public record IndicadorProfissionalResponse(
        UUID profissionalId,
        String nome,
        long quantidadeAtendimentos
) {
}