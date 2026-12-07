package com.example.MedDesk.service;

import com.example.MedDesk.dto.QuartoRequest;
import com.example.MedDesk.exception.RecursoNaoEncontradoException;
import com.example.MedDesk.exception.RegraNegocioException;
import com.example.MedDesk.model.Internacao;
import com.example.MedDesk.model.Quarto;
import com.example.MedDesk.model.enums.SituacaoQuarto;
import com.example.MedDesk.model.interfaces.CalculadoraIndicadores;
import com.example.MedDesk.repository.QuartoRepository;
import com.example.MedDesk.util.ControleInformacao;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Predicate;

@Service
@Transactional
public class QuartoService {

    private final QuartoRepository quartoRepository;
    private final ControleInformacao<Quarto> controleQuartos;
    private final AtendimentoService atendimentoService;

    public QuartoService(QuartoRepository quartoRepository,
                         ControleInformacao<Quarto> controleQuartos,
                         AtendimentoService atendimentoService) {
        this.quartoRepository = quartoRepository;
        this.controleQuartos = controleQuartos;
        this.atendimentoService = atendimentoService;
    }

    public List<Quarto> listar(SituacaoQuarto situacao) {
        Predicate<Quarto> filtro = q -> situacao == null || q.getSituacaoAtual() == situacao;
        return controleQuartos.ordenar(controleQuartos.filtrar(quartoRepository.findAll(), filtro),
                Comparator.comparingInt((Quarto quarto) -> quarto.getNumeroIdentificacao()));
    }

    public long quantidadePorSituacao(SituacaoQuarto situacao) {
        CalculadoraIndicadores<Quarto> contagem = CalculadoraIndicadores.contagem();
        return contagem.calcular(listar(situacao));
    }

    public Map<SituacaoQuarto, Long> quantidadePorSituacao() {
        Map<SituacaoQuarto, Long> resultado = new EnumMap<>(SituacaoQuarto.class);
        for (SituacaoQuarto situacao : SituacaoQuarto.values()) {
            resultado.put(situacao, 0L);
        }
        resultado.putAll(controleQuartos.agrupar(quartoRepository.findAll(),
                (Quarto quarto) -> quarto.getSituacaoAtual(), CalculadoraIndicadores.contagem()));
        return resultado;
    }

    public Optional<Quarto> encontrarPorNumero(int numero) {
        Predicate<Quarto> porNumero = q -> q.getNumeroIdentificacao() == numero;
        return controleQuartos.buscarPrimeiro(quartoRepository.findAll(), porNumero);
    }

    public Quarto buscarPorNumero(int numero) {
        return encontrarPorNumero(numero)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Quarto não encontrado: " + numero));
    }

    public Quarto cadastrar(QuartoRequest dto) {
        if (encontrarPorNumero(dto.numeroIdentificacao()).isPresent()) {
            throw new RegraNegocioException("Já existe um quarto com o número " + dto.numeroIdentificacao());
        }
        Quarto quarto = new Quarto(dto.numeroIdentificacao(), dto.andar(), dto.capacidadeMaximaPacientes());
        return quartoRepository.save(quarto);
    }

    public Quarto atualizar(int numero, QuartoRequest dto) {
        Quarto quarto = buscarPorNumero(numero);
        quarto.setAndar(dto.andar());
        quarto.setCapacidadeMaximaPacientes(dto.capacidadeMaximaPacientes());
        return quartoRepository.save(quarto);
    }

    public void remover(int numero) {
        Quarto quarto = buscarPorNumero(numero);
        if (!quarto.getPacientes().isEmpty()) {
            throw new RegraNegocioException("Não é possível remover um quarto com pacientes internados");
        }
        Predicate<Internacao> noQuarto = i -> i.getQuarto().getNumeroIdentificacao() == numero;
        if (!atendimentoService.listarPorTipo(Internacao.class, noQuarto).isEmpty()) {
            throw new RegraNegocioException("Não é possível remover um quarto que possui internações registradas");
        }
        quartoRepository.delete(quarto);
    }
}