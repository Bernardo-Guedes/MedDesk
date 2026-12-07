package com.example.MedDesk.controller;

import com.example.MedDesk.dto.SalaCirurgicaRequest;
import com.example.MedDesk.model.SalaCirurgica;
import com.example.MedDesk.service.SalaCirurgicaService;
import jakarta.validation.Valid;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@RestController
@RequestMapping("/salas-cirurgicas")
public class SalaCirurgicaController {

    private final SalaCirurgicaService salaService;

    public SalaCirurgicaController(SalaCirurgicaService salaService) {
        this.salaService = salaService;
    }

    @PostMapping
    public ResponseEntity<SalaCirurgica> cadastrar(@RequestBody @Valid SalaCirurgicaRequest dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(salaService.cadastrar(dto));
    }

    @GetMapping
    public ResponseEntity<List<SalaCirurgica>> listar() {
        return ResponseEntity.ok(salaService.listar());
    }

    @GetMapping("/disponiveis")
    public ResponseEntity<List<SalaCirurgica>> listarDisponiveis(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data,
            @RequestParam @DateTimeFormat(pattern = "HH:mm") LocalTime horario,
            @RequestParam(defaultValue = "60") int duracaoMinutos) {
        return ResponseEntity.ok(salaService.listarDisponiveis(data, horario, duracaoMinutos));
    }

    @GetMapping("/{numero}")
    public ResponseEntity<SalaCirurgica> buscarPorNumero(@PathVariable int numero) {
        return ResponseEntity.ok(salaService.buscarPorNumero(numero));
    }

    @PutMapping("/{numero}")
    public ResponseEntity<SalaCirurgica> atualizar(@PathVariable int numero, @RequestBody @Valid SalaCirurgicaRequest dto) {
        return ResponseEntity.ok(salaService.atualizar(numero, dto));
    }

    @DeleteMapping("/{numero}")
    public ResponseEntity<Void> remover(@PathVariable int numero) {
        salaService.remover(numero);
        return ResponseEntity.noContent().build();
    }
}