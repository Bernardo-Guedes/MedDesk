package com.example.MedDesk.service;

import com.example.MedDesk.dto.IndicadorProfissionalResponse;
import com.example.MedDesk.exception.AtendimentoIndisponivelException;
import com.example.MedDesk.exception.RecursoNaoEncontradoException;
import com.example.MedDesk.model.Atendimento;
import com.example.MedDesk.model.Paciente;
import com.example.MedDesk.model.ProfissionalSaude;
import com.example.MedDesk.model.enums.Especialidade;
import com.example.MedDesk.model.enums.ModalidadeAtendimento;
import com.example.MedDesk.model.interfaces.CalculadoraIndicadores;
import com.example.MedDesk.repository.AtendimentoRepository;
import com.example.MedDesk.util.ControleInformacao;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.function.BiFunction;
import java.util.function.Consumer;
import java.util.function.Predicate;
import java.util.stream.Collectors;

@Service 
@Transactional
public class AtendimentoService {

    private static final Comparator<Atendimento> POR_DATA_HORARIO =
            Comparator.comparing((Atendimento a) -> a.getData()).thenComparing(a -> a.getHorario());

    private final AtendimentoRepository atendimentoRepository;
    private final ControleInformacao<Atendimento> controleAtendimentos;
    private final PacienteService pacienteService;
    private final ProfissionalSaudeService profissionalService;

    public AtendimentoService(AtendimentoRepository atendimentoRepository,
                              ControleInformacao<Atendimento> controleAtendimentos,
                              PacienteService pacienteService,
                              ProfissionalSaudeService profissionalService) {
        this.atendimentoRepository = atendimentoRepository;
        this.controleAtendimentos = controleAtendimentos;
        this.pacienteService = pacienteService;
        this.profissionalService = profissionalService;
    }

    public List<Atendimento> listar(Predicate<Atendimento> filtro) {
        return controleAtendimentos.ordenar(controleAtendimentos.filtrar(atendimentoRepository.findAll(), filtro), POR_DATA_HORARIO);
    }

    public <T extends Atendimento> List<T> listarPorTipo(Class<T> tipo, Predicate<T> filtro) {
        Predicate<Atendimento> filtroGeral = a -> tipo.isInstance(a) && filtro.test(tipo.cast(a));
        return controleAtendimentos
                .filtrar(atendimentoRepository.findAll(), filtroGeral)
                .stream()
                .map(tipo::cast)
                .toList();
    }

    public <T extends Atendimento> List<T> listarPorTipo(Class<T> tipo, Predicate<T> filtro, Comparator<? super T> ordenacao) {
        return controleAtendimentos.ordenar(listarPorTipo(tipo, filtro), ordenacao);
    }

    public <T extends Atendimento> List<T> listarPorTipo(Class<T> tipo) {
        return listarPorTipo(tipo, a -> true);
    }

    public <T extends Atendimento> T buscarPorId(Class<T> tipo, UUID id, String descricaoRecurso) {
        Predicate<T> porId = a -> a.getId().equals(id);
        return listarPorTipo(tipo, porId).stream()
                .findFirst()
                .orElseThrow(() -> new RecursoNaoEncontradoException(descricaoRecurso + " não encontrado(a): " + id));
    }

    public List<Atendimento> filtrar(UUID pacienteId, UUID profissionalId,
                                     ModalidadeAtendimento modalidade, String situacao) {
        Predicate<Atendimento> criterio = a -> true;
        if (pacienteId != null) {
            criterio = criterio.and(doPaciente(pacienteId));
        }
        if (profissionalId != null) {
            criterio = criterio.and(doProfissional(profissionalId));
        }
        if (modalidade != null) {
            criterio = criterio.and(a -> a.getModalidade() == modalidade);
        }
        if (situacao != null && !situacao.isBlank()) {
            criterio = criterio.and(a -> a.getSituacao().equalsIgnoreCase(situacao.trim()));
        }
        return listar(criterio);
    }

    public static Predicate<Atendimento> doPaciente(UUID pacienteId) {
        return a -> a.getPaciente().getId().equals(pacienteId);
    }

    public static Predicate<Atendimento> doProfissional(UUID profissionalId) {
        return a -> a.getProfissionalSaude().getId().equals(profissionalId);
    }

    public <T extends Atendimento> T salvar(T atendimento) {
        return atendimentoRepository.save(atendimento);
    }

    public <T extends Atendimento> T alterar(T atendimento, Consumer<T> acao){ 
        acao.accept(atendimento);
        return salvar(atendimento);
    }

    public <T extends Atendimento> T alterar(Class<T> tipo, UUID id, String descricaoRecurso, Consumer<T> acao) {
        return alterar(buscarPorId(tipo, id, descricaoRecurso), acao);
    }

    public <T extends Atendimento> T registrar(UUID pacienteId, UUID profissionalId,
                                               BiFunction<Paciente, ProfissionalSaude, T> criacao) {
        Paciente paciente = pacienteService.buscarPorId(pacienteId);
        ProfissionalSaude profissional = profissionalService.buscarPorId(profissionalId);

        T atendimento = criacao.apply(paciente, profissional);
        verificarDisponibilidade(atendimento);

        T salvo = salvar(atendimento);
        paciente.getHistoricoMedico().adicionarAtendimento(salvo);
        return salvo;
    }

    public void registrarNoHistorico(Atendimento atendimento, String texto) {
        atendimento.getPaciente().getHistoricoMedico()
                .adicionarInformacaoRelevante(atendimento.getData() + " - " + texto);
    }

    public void validarDataFutura(LocalDate data, LocalTime horario) {
        if (data == null || horario == null) {
            throw new IllegalArgumentException("Data e horário do atendimento são obrigatórios");
        }
        if (LocalDateTime.of(data, horario).isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Não é possível agendar para uma data/horário que já passou");
        }
    }

    public void verificarDisponibilidade(Atendimento novo) {
        if (!novo.ocupaAgenda()) {
            return;
        }
        Predicate<Atendimento> conflitante = a -> !a.getId().equals(novo.getId())
                && a.ocupaAgenda()
                && a.conflitaCom(novo);

        List<Atendimento> todos = atendimentoRepository.findAll();

        if (controleAtendimentos.existe(todos, conflitante.and(doProfissional(novo.getProfissionalSaude().getId())))) {
            throw new AtendimentoIndisponivelException("O profissional " + novo.getProfissionalSaude().getNome()
                    + " já possui um atendimento agendado em " + novo.getData() + " às " + novo.getHorario());
        }
        if (controleAtendimentos.existe(todos, conflitante.and(doPaciente(novo.getPaciente().getId())))) {
            throw new AtendimentoIndisponivelException("O paciente " + novo.getPaciente().getNome()
                    + " já possui um atendimento simultâneo em " + novo.getData() + " às " + novo.getHorario());
        }
    }

    public List<ProfissionalSaude> listarProfissionaisDisponiveis(Especialidade especialidade,
                                                                  LocalDate data, LocalTime horario) {
        LocalDateTime inicio = LocalDateTime.of(data, horario);
        LocalDateTime fim = inicio.plusMinutes(Atendimento.DURACAO_PADRAO_MINUTOS);

        Predicate<Atendimento> ocupaNoHorario = a -> a.ocupaAgenda() && a.conflitaCom(inicio, fim);
        Set<UUID> ocupados = controleAtendimentos.filtrar(atendimentoRepository.findAll(), ocupaNoHorario)
                .stream()
                .map(a -> a.getProfissionalSaude().getId())
                .collect(Collectors.toSet());

        return profissionalService.listar(especialidade, p -> !ocupados.contains(p.getId()));
    }

    public Map<ModalidadeAtendimento, Long> quantidadePorModalidade() {
        Map<ModalidadeAtendimento, Long> resultado = new EnumMap<>(ModalidadeAtendimento.class);
        for (ModalidadeAtendimento modalidade : ModalidadeAtendimento.values()) {
            resultado.put(modalidade, 0L);
        }
        resultado.putAll(controleAtendimentos.agrupar(atendimentoRepository.findAll(),
                (Atendimento a) -> a.getModalidade(), CalculadoraIndicadores.contagem()));
        return resultado;
    }

    public List<IndicadorProfissionalResponse> quantidadePorProfissional() {
        Map<UUID, Long> porProfissional = controleAtendimentos.agrupar(atendimentoRepository.findAll(),
                a -> a.getProfissionalSaude().getId(), CalculadoraIndicadores.contagem());

        return profissionalService.listar(null, p -> true).stream()
                .map(p -> new IndicadorProfissionalResponse(p.getId(), p.getNome(),
                        ProfissionalSaudeService.categoriaDe(p),
                        porProfissional.getOrDefault(p.getId(), 0L)))
                .sorted(Comparator.comparingLong((IndicadorProfissionalResponse r) -> r.quantidadeAtendimentos()).reversed())
                .toList();
    }

    public long quantidadeDoProfissional(UUID profissionalId) {
        profissionalService.buscarPorId(profissionalId);
        CalculadoraIndicadores<Atendimento> contagem = CalculadoraIndicadores.contagem();
        return contagem.calcular(listar(doProfissional(profissionalId)));
    }
}
