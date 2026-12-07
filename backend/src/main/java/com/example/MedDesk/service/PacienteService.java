package com.example.MedDesk.service;

import com.example.MedDesk.dto.PacienteRequest;
import com.example.MedDesk.exception.RecursoNaoEncontradoException;
import com.example.MedDesk.exception.RegraNegocioException;
import com.example.MedDesk.model.HistoricoMedico;
import com.example.MedDesk.model.Paciente;
import com.example.MedDesk.repository.PacienteRepository;
import com.example.MedDesk.util.ControleInformacao;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.function.Predicate;

@Service
@Transactional
public class PacienteService {

    private final PacienteRepository pacienteRepository;
    private final ControleInformacao<Paciente> controlePacientes;

    public PacienteService(PacienteRepository pacienteRepository,
                           ControleInformacao<Paciente> controlePacientes) {
        this.pacienteRepository = pacienteRepository;
        this.controlePacientes = controlePacientes;
    }

    public List<Paciente> listar(String nome) {
        Predicate<Paciente> porNome = p -> nome == null || nome.isBlank()
                || p.getNome().toLowerCase().contains(nome.trim().toLowerCase());
        return controlePacientes.ordenar(controlePacientes.filtrar(pacienteRepository.findAll(), porNome),
                Comparator.comparing((Paciente paciente) -> paciente.getNome(), String.CASE_INSENSITIVE_ORDER));
    }

    public Paciente buscarPorId(UUID id) {
        Predicate<Paciente> porId = p -> p.getId().equals(id);
        return controlePacientes.buscarPrimeiro(pacienteRepository.findAll(), porId)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Paciente não encontrado: " + id));
    }

    private Optional<Paciente> encontrarPorCpf(String cpf) {
        String cpfNormalizado = Paciente.normalizarCpf(cpf);
        Predicate<Paciente> porCpf = p -> p.getCpf().equals(cpfNormalizado);
        return controlePacientes.buscarPrimeiro(pacienteRepository.findAll(), porCpf);
    }
    
    public Paciente buscarPorCpf(String cpf) {
        return encontrarPorCpf(cpf)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Paciente não encontrado: " + cpf));
    }

    private void verificarCpfUnico(String cpf, UUID idIgnorado) {
        encontrarPorCpf(cpf).ifPresent(existente -> {
            if (!existente.getId().equals(idIgnorado)) {
                throw new RegraNegocioException("Já existe um paciente cadastrado com o CPF " + Paciente.normalizarCpf(cpf));
            }
        });
    }

    public Paciente cadastrar(PacienteRequest dto) {
        Paciente paciente = new Paciente(dto.nome(), dto.cpf(), dto.dataNascimento(),
                dto.telefone(), dto.endereco(), dto.email());
        verificarCpfUnico(paciente.getCpf(), null);
        return pacienteRepository.save(paciente);
    }

    public Paciente atualizar(UUID id, PacienteRequest dto) {
        Paciente paciente = buscarPorId(id);
        verificarCpfUnico(dto.cpf(), id);


        paciente.setNome(dto.nome());
        paciente.setCpf(dto.cpf());
        paciente.setDataNascimento(dto.dataNascimento());
        paciente.setTelefone(dto.telefone());
        paciente.setEndereco(dto.endereco());
        paciente.setEmail(dto.email());
        return pacienteRepository.save(paciente);
    }

    public void remover(UUID id) {
        Paciente paciente = buscarPorId(id);
        if (!paciente.getHistoricoMedico().isVazio()) {
            throw new RegraNegocioException("Não é possível remover um paciente que possui atendimentos no histórico");
        }
        pacienteRepository.delete(paciente);
    }

    public HistoricoMedico consultarHistorico(UUID id) {
        return buscarPorId(id).getHistoricoMedico();
    }
}