package com.example.MedDesk.service;

import com.example.MedDesk.dto.SalaCirurgicaRequest;
import com.example.MedDesk.exception.RecursoNaoEncontradoException;
import com.example.MedDesk.exception.RegraNegocioException;
import com.example.MedDesk.model.ProcedimentoCirurgico;
import com.example.MedDesk.model.SalaCirurgica;
import com.example.MedDesk.repository.SalaCirurgicaRepository;
import com.example.MedDesk.util.ControleInformacao;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.function.Predicate;

@Service
@Transactional
public class SalaCirurgicaService {

    private final SalaCirurgicaRepository salaRepository;
    private final ControleInformacao<SalaCirurgica> controleSalas;
    private final AtendimentoService atendimentoService;

    public SalaCirurgicaService(SalaCirurgicaRepository salaRepository,
                                ControleInformacao<SalaCirurgica> controleSalas,
                                AtendimentoService atendimentoService) {
        this.salaRepository = salaRepository;
        this.controleSalas = controleSalas;
        this.atendimentoService = atendimentoService;
    }

    public List<SalaCirurgica> listar() {
        return controleSalas.ordenar(salaRepository.findAll(), Comparator.comparingInt((SalaCirurgica sala) -> sala.getNumero()));
    }

    // Salas sem procedimento reservado no período [data horario, + duracao)
    public List<SalaCirurgica> listarDisponiveis(LocalDate data, LocalTime horario, int duracaoMinutos) {
        if (duracaoMinutos <= 0) {
            throw new IllegalArgumentException("A duração deve ser maior que zero");
        }
        LocalDateTime inicio = LocalDateTime.of(data, horario);
        LocalDateTime fim = inicio.plusMinutes(duracaoMinutos);
        List<ProcedimentoCirurgico> procedimentosNoPeriodo = atendimentoService.listarPorTipo(
                ProcedimentoCirurgico.class, p -> p.ocupaAgenda() && p.conflitaCom(inicio, fim));

        Predicate<SalaCirurgica> livre = s -> procedimentosNoPeriodo.stream().noneMatch(p -> p.reservaSala(s));
        return controleSalas.filtrar(listar(), livre);
    }

    public Optional<SalaCirurgica> encontrarPorNumero(int numero) {
        Predicate<SalaCirurgica> porNumero = s -> s.getNumero() == numero;
        return controleSalas.buscarPrimeiro(salaRepository.findAll(), porNumero);
    }

    public SalaCirurgica buscarPorNumero(int numero) {
        return encontrarPorNumero(numero)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Sala cirúrgica não encontrada: " + numero));
    }

    public SalaCirurgica cadastrar(SalaCirurgicaRequest dto) {
        if (encontrarPorNumero(dto.numero()).isPresent()) {
            throw new RegraNegocioException("Já existe uma sala cirúrgica com o número " + dto.numero());
        }
        return salaRepository.save(new SalaCirurgica(dto.numero(), dto.andar()));
    }

    public SalaCirurgica atualizar(int numero, SalaCirurgicaRequest dto) {
        SalaCirurgica sala = buscarPorNumero(numero);
        sala.setAndar(dto.andar());
        return salaRepository.save(sala);
    }

    public void remover(int numero) {
        SalaCirurgica sala = buscarPorNumero(numero);
        Predicate<ProcedimentoCirurgico> naSala = p -> p.getSalaCirurgica().getNumero() == numero;
        if (!atendimentoService.listarPorTipo(ProcedimentoCirurgico.class, naSala).isEmpty()) {
            throw new RegraNegocioException("Não é possível remover uma sala que possui procedimentos registrados");
        }
        salaRepository.delete(sala);
    }
}