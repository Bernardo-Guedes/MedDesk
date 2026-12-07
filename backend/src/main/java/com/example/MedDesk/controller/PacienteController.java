package com.example.MedDesk.controller;

import com.example.MedDesk.dto.PacienteRequest;
import com.example.MedDesk.model.Atendimento;
import com.example.MedDesk.model.HistoricoMedico;
import com.example.MedDesk.model.enums.ModalidadeAtendimento;
import com.example.MedDesk.service.AtendimentoService;
import com.example.MedDesk.model.Paciente;
import com.example.MedDesk.service.PacienteService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/pacientes")
public class PacienteController {

    private final PacienteService pacienteService;
    private final AtendimentoService atendimentoService;

    public PacienteController(PacienteService pacienteService, AtendimentoService atendimentoService) {
        this.pacienteService = pacienteService;
        this.atendimentoService = atendimentoService;
    }

    @PostMapping
    public ResponseEntity<Paciente> cadastrar(@RequestBody @Valid PacienteRequest dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(pacienteService.cadastrar(dto));
    }

    @GetMapping
    public ResponseEntity<List<Paciente>> listar(@RequestParam(required = false) String nome) {
        return ResponseEntity.ok(pacienteService.listar(nome));
    }

    @GetMapping("/cpf/{cpf}")
    public ResponseEntity<Paciente> buscarPorCpf(@PathVariable String cpf) {
        return ResponseEntity.ok(pacienteService.buscarPorCpf(cpf));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Paciente> buscarPorId(@PathVariable UUID id) {
        return ResponseEntity.ok(pacienteService.buscarPorId(id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Paciente> atualizar(@PathVariable UUID id, @RequestBody @Valid PacienteRequest dto) {
        return ResponseEntity.ok(pacienteService.atualizar(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable UUID id) {
        pacienteService.remover(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/atendimentos")
    public ResponseEntity<List<Atendimento>> listarAtendimentos(@PathVariable UUID id,
                                                                @RequestParam(required = false) ModalidadeAtendimento modalidade,
                                                                @RequestParam(required = false) String situacao) {
        pacienteService.buscarPorId(id);
        return ResponseEntity.ok(atendimentoService.filtrar(id, null, modalidade, situacao));
    }

    @GetMapping("/{id}/historico")
    public ResponseEntity<HistoricoMedico> consultarHistorico(@PathVariable UUID id) {
        return ResponseEntity.ok(pacienteService.consultarHistorico(id));
    }
}