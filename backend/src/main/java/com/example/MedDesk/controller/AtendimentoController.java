package com.example.MedDesk.controller;

import com.example.MedDesk.dto.IndicadorProfissionalResponse;
import com.example.MedDesk.model.Atendimento;
import com.example.MedDesk.model.enums.ModalidadeAtendimento;
import com.example.MedDesk.service.AtendimentoService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.UUID;


@RestController
@RequestMapping("/atendimentos")
public class AtendimentoController {

    private final AtendimentoService atendimentoService;

    public AtendimentoController(AtendimentoService atendimentoService) {
        this.atendimentoService = atendimentoService;
    }

    @GetMapping
    public ResponseEntity<List<Atendimento>> filtrar(@RequestParam(required = false) UUID pacienteId,
                                                     @RequestParam(required = false) UUID profissionalId,
                                                     @RequestParam(required = false) ModalidadeAtendimento modalidade,
                                                     @RequestParam(required = false) String situacao) {
        return ResponseEntity.ok(atendimentoService.filtrar(pacienteId, profissionalId, modalidade, situacao));
    }

    @GetMapping("/indicadores/modalidade")
    public ResponseEntity<Map<ModalidadeAtendimento, Long>> quantidadePorModalidade() {
        return ResponseEntity.ok(atendimentoService.quantidadePorModalidade());
    }

    @GetMapping("/indicadores/profissional")
    public ResponseEntity<List<IndicadorProfissionalResponse>> quantidadePorProfissional() {
        return ResponseEntity.ok(atendimentoService.quantidadePorProfissional());
    }
}