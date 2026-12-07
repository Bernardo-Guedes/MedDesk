package com.example.MedDesk.service;

import com.example.MedDesk.dto.ProfissionalRequest;
import com.example.MedDesk.exception.RecursoNaoEncontradoException;
import com.example.MedDesk.exception.RegraNegocioException;
import com.example.MedDesk.model.Atendimento;
import com.example.MedDesk.model.Cirurgiao;
import com.example.MedDesk.model.ClinicoGeral;
import com.example.MedDesk.model.Especialista;
import com.example.MedDesk.model.ProfissionalSaude;
import com.example.MedDesk.model.enums.Especialidade;
import com.example.MedDesk.repository.AtendimentoRepository;
import com.example.MedDesk.repository.ProfissionalSaudeRepository;
import com.example.MedDesk.util.ControleInformacao;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import java.util.function.Predicate;

@Service
@Transactional
public class ProfissionalSaudeService {

    private final ProfissionalSaudeRepository profissionalRepository;
    private final AtendimentoRepository atendimentoRepository;
    private final ControleInformacao<ProfissionalSaude> controleProfissionais;
    private final ControleInformacao<Atendimento> controleAtendimentos;

    public ProfissionalSaudeService(ProfissionalSaudeRepository profissionalRepository,
                                    AtendimentoRepository atendimentoRepository,
                                    ControleInformacao<ProfissionalSaude> controleProfissionais,
                                    ControleInformacao<Atendimento> controleAtendimentos) {
        this.profissionalRepository = profissionalRepository;
        this.atendimentoRepository = atendimentoRepository;
        this.controleProfissionais = controleProfissionais;
        this.controleAtendimentos = controleAtendimentos;
    }

    public List<ProfissionalSaude> listar(Especialidade especialidade, Predicate<ProfissionalSaude> criterioExtra) {
        Predicate<ProfissionalSaude> porEspecialidade = p -> especialidade == null
                || p instanceof Especialista e && e.atuaEm(especialidade);
        return controleProfissionais.ordenar(
                controleProfissionais.filtrar(profissionalRepository.findAll(), porEspecialidade.and(criterioExtra)),
                Comparator.comparing((ProfissionalSaude profissional) -> profissional.getNome(), String.CASE_INSENSITIVE_ORDER));
    }

    public List<ProfissionalSaude> listar(Especialidade especialidade, String categoria) {
        Predicate<ProfissionalSaude> porCategoria = p -> categoria == null || categoria.isBlank()
                || categoriaDe(p).equalsIgnoreCase(categoria.trim());
        return listar(especialidade, porCategoria);
    }

    public ProfissionalSaude buscarPorId(UUID id) {
        Predicate<ProfissionalSaude> porId = p -> p.getId().equals(id);
        return controleProfissionais.buscarPrimeiro(profissionalRepository.findAll(), porId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Profissional não encontrado: " + id));
    }

    public ProfissionalSaude cadastrar(ProfissionalRequest dto) {
        verificarRegistroUnico(dto.registroProfissional(), null);

        ProfissionalSaude profissional = switch (dto.categoria()) {
            case "CLINICO_GERAL" -> new ClinicoGeral(dto.nome(), dto.registroProfissional(),
                    dto.telefone(), dto.email());
            case "ESPECIALISTA" -> new Especialista(dto.nome(), dto.registroProfissional(),
                    dto.telefone(), dto.email(), dto.especialidade());
            case "CIRURGIAO" -> new Cirurgiao(dto.nome(), dto.registroProfissional(),
                    dto.telefone(), dto.email(), dto.atuacaoCirurgica());
            default -> throw new RegraNegocioException("Categoria de profissional inválida: " + dto.categoria());
        };
        return profissionalRepository.save(profissional);
    }

    public ProfissionalSaude atualizar(UUID id, ProfissionalRequest dto) {
        ProfissionalSaude profissional = buscarPorId(id);

        if (!categoriaDe(profissional).equals(dto.categoria())) {
            throw new RegraNegocioException("Não é possível alterar a categoria de um profissional já cadastrado");
        }

        verificarRegistroUnico(dto.registroProfissional(), id);

        profissional.setNome(dto.nome());
        profissional.setRegistroProfissional(dto.registroProfissional());
        profissional.setTelefone(dto.telefone());
        profissional.setEmail(dto.email());

        if (profissional instanceof Especialista especialista && dto.especialidade() != null
                && !especialista.atuaEm(dto.especialidade())) {
            if (possuiAtendimentos(id)) {
                throw new RegraNegocioException("Não é possível alterar a especialidade de um profissional que já possui atendimentos");
            }
            especialista.setEspecialidade(dto.especialidade());
        }
        if (profissional instanceof Cirurgiao cirurgiao && dto.atuacaoCirurgica() != null) {
            cirurgiao.setAtuacaoCirurgica(dto.atuacaoCirurgica());
        }
        return profissionalRepository.save(profissional);
    }

    public void remover(UUID id) {
        ProfissionalSaude profissional = buscarPorId(id);
        if (possuiAtendimentos(id)) {
            throw new RegraNegocioException("Não é possível remover um profissional que possui atendimentos registrados");
        }
        profissionalRepository.delete(profissional);
    }

    private boolean possuiAtendimentos(UUID profissionalId) {
        return controleAtendimentos.existe(atendimentoRepository.findAll(), AtendimentoService.doProfissional(profissionalId));
    }

    private void verificarRegistroUnico(String registro, UUID idIgnorado) {
        if (registro == null) {return;}

        String registroLimpo = registro.trim();
        Predicate<ProfissionalSaude> duplicado = p ->
                p.getRegistroProfissional().equals(registroLimpo) && !p.getId().equals(idIgnorado);
        if (controleProfissionais.existe(profissionalRepository.findAll(), duplicado)) {
            throw new RegraNegocioException("Já existe um profissional com o registro " + registroLimpo);
        };
    }

    private static String categoriaDe(ProfissionalSaude profissional) {
        return switch (profissional) {
            case ClinicoGeral c -> "CLINICO_GERAL";
            case Especialista e -> "ESPECIALISTA";
            case Cirurgiao c -> "CIRURGIAO";
            default -> profissional.getClass().getSimpleName().toUpperCase();
        };
    }
}