package com.example.MedDesk.config;

import com.example.MedDesk.dto.ConsultaRotinaRequest;
import com.example.MedDesk.dto.EmergenciaRequest;
import com.example.MedDesk.dto.EncaminhamentoRequest;
import com.example.MedDesk.dto.InternacaoRequest;
import com.example.MedDesk.dto.PacienteRequest;
import com.example.MedDesk.dto.ProcedimentoCirurgicoRequest;
import com.example.MedDesk.dto.ProfissionalRequest;
import com.example.MedDesk.dto.QuartoRequest;
import com.example.MedDesk.dto.SalaCirurgicaRequest;
import com.example.MedDesk.model.ConsultaRotina;
import com.example.MedDesk.model.Paciente;
import com.example.MedDesk.model.ProcedimentoCirurgico;
import com.example.MedDesk.model.ProfissionalSaude;
import com.example.MedDesk.model.enums.Especialidade;
import com.example.MedDesk.model.enums.Prioridade;
import com.example.MedDesk.service.AtendimentoService;
import com.example.MedDesk.service.ConsultaService;
import com.example.MedDesk.service.EmergenciaService;
import com.example.MedDesk.service.InternacaoService;
import com.example.MedDesk.service.PacienteService;
import com.example.MedDesk.service.ProcedimentoCirurgicoService;
import com.example.MedDesk.service.ProfissionalSaudeService;
import com.example.MedDesk.service.QuartoService;
import com.example.MedDesk.service.SalaCirurgicaService;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

/*
 * Popula o banco com dados de exemplo na inicialização, SOMENTE se ainda não houver pacientes.
 * Desligar: SEED_ENABLED=false (ou app.seed.enabled=false).
 */
@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final PacienteService pacienteService;
    private final ProfissionalSaudeService profissionalService;
    private final QuartoService quartoService;
    private final SalaCirurgicaService salaService;
    private final AtendimentoService atendimentoService;
    private final ConsultaService consultaService;
    private final EmergenciaService emergenciaService;
    private final ProcedimentoCirurgicoService procedimentoService;
    private final InternacaoService internacaoService;

    public DataSeeder(PacienteService pacienteService, ProfissionalSaudeService profissionalService,
                      QuartoService quartoService, SalaCirurgicaService salaService,
                      AtendimentoService atendimentoService, ConsultaService consultaService,
                      EmergenciaService emergenciaService, ProcedimentoCirurgicoService procedimentoService,
                      InternacaoService internacaoService) {
        this.pacienteService = pacienteService;
        this.profissionalService = profissionalService;
        this.quartoService = quartoService;
        this.salaService = salaService;
        this.atendimentoService = atendimentoService;
        this.consultaService = consultaService;
        this.emergenciaService = emergenciaService;
        this.procedimentoService = procedimentoService;
        this.internacaoService = internacaoService;
    }

    @Override
    public void run(String... args) {
        if (!pacienteService.listar(null).isEmpty()) {
            log.info("Seeder: banco já possui dados, nada a fazer.");
            return;
        }
        log.info("Seeder: populando o banco com dados de exemplo...");

        // ------------------------------------------------------------ pacientes
        UUID joao = paciente("João Pedro Almeida", "123.456.789-01", "1985-03-12", "(31) 98811-1001", "Rua da Bahia, 1000 - Centro, Belo Horizonte", "joao.almeida@email.com");
        UUID maria = paciente("Maria Clara Fernandes", "234.567.890-12", "1992-07-25", "(31) 98811-1002", "Av. Afonso Pena, 2500 - Funcionários, Belo Horizonte", "maria.fernandes@email.com");
        UUID lucas = paciente("Lucas Gabriel Santos", "345.678.901-23", "2001-11-02", "(31) 98811-1003", "Rua Pernambuco, 350 - Savassi, Belo Horizonte", "lucas.santos@email.com");
        UUID beatriz = paciente("Beatriz Oliveira Costa", "456.789.012-34", "1978-01-19", "(31) 98811-1004", "Av. do Contorno, 4800 - Serra, Belo Horizonte", "beatriz.costa@email.com");
        UUID rafael = paciente("Rafael Martins Ribeiro", "567.890.123-45", "1964-05-30", "(31) 98811-1005", "Rua Padre Eustáquio, 1200 - Carlos Prates, Belo Horizonte", "rafael.ribeiro@email.com");
        UUID helena = paciente("Helena Duarte Moreira", "678.901.234-56", "1950-09-08", "(31) 98811-1006", "Av. Amazonas, 7000 - Gameleira, Belo Horizonte", "helena.moreira@email.com");
        UUID tiago = paciente("Tiago Henrique Lopes", "789.012.345-67", "1997-12-14", "(31) 98811-1007", "Rua Itapecerica, 500 - Lagoinha, Belo Horizonte", "tiago.lopes@email.com");
        UUID camila = paciente("Camila Rezende Prado", "890.123.456-78", "1989-04-03", "(31) 98811-1008", "Av. Cristiano Machado, 3000 - Cidade Nova, Belo Horizonte", "camila.prado@email.com");

        // ------------------------------------------------------------ profissionais
        UUID ana = profissional("CLINICO_GERAL", "Dra. Ana Souza", "CRM-MG 10001", "(31) 3333-1001", "ana.souza@meddesk.com", null, null);
        UUID bruno = profissional("CLINICO_GERAL", "Dr. Bruno Lima", "CRM-MG 10002", "(31) 3333-1002", "bruno.lima@meddesk.com", null, null);
        UUID carlos = profissional("ESPECIALISTA", "Dr. Carlos Mendes", "CRM-MG 20001", "(31) 3333-2001", "carlos.mendes@meddesk.com", Especialidade.CARDIOLOGIA, null);
        UUID daniela = profissional("ESPECIALISTA", "Dra. Daniela Rocha", "CRM-MG 20002", "(31) 3333-2002", "daniela.rocha@meddesk.com", Especialidade.NEUROLOGIA, null);
        UUID eduardo = profissional("ESPECIALISTA", "Dr. Eduardo Alves", "CRM-MG 20003", "(31) 3333-2003", "eduardo.alves@meddesk.com", Especialidade.ORTOPEDIA, null);
        UUID fernanda = profissional("CIRURGIAO", "Dra. Fernanda Castro", "CRM-MG 30001", "(31) 3333-3001", "fernanda.castro@meddesk.com", null, "Cirurgia geral");
        UUID gustavo = profissional("CIRURGIAO", "Dr. Gustavo Pereira", "CRM-MG 30002", "(31) 3333-3002", "gustavo.pereira@meddesk.com", null, "Cirurgia ortopédica");

        // ------------------------------------------------------------ quartos e salas cirúrgicas
        quartoService.cadastrar(new QuartoRequest(101, 1, 2));
        quartoService.cadastrar(new QuartoRequest(102, 1, 1));
        quartoService.cadastrar(new QuartoRequest(201, 2, 3));
        quartoService.cadastrar(new QuartoRequest(202, 2, 1));
        salaService.cadastrar(new SalaCirurgicaRequest(1, 3));
        salaService.cadastrar(new SalaCirurgicaRequest(2, 3));

        LocalDate hoje = LocalDate.now();

        // ------------------------------------------------------------ histórico: consultas já realizadas
        UUID rotinaJoao = consultaPassada(joao, ana, hoje.minusDays(30), "09:00", "Dor no peito ao fazer esforço",
                "Pressão 150x95. Solicitado ECG e encaminhamento para cardiologia.");
        consultaPassada(maria, ana, hoje.minusDays(20), "10:00", "Check-up anual",
                "Exames de rotina dentro da normalidade.");
        UUID rotinaLucas = consultaPassada(lucas, bruno, hoje.minusDays(12), "14:00", "Dor no joelho após partida de futebol",
                "Suspeita de lesão ligamentar. Encaminhado para ortopedia.");
        consultaPassada(beatriz, bruno, hoje.minusDays(5), "08:30", "Enxaqueca frequente",
                "Prescrito analgésico; acompanhar a frequência das crises.");
        especializadaPassada(rotinaJoao, carlos, Especialidade.CARDIOLOGIA, hoje.minusDays(15), "11:00",
                "ECG com alterações leves. Iniciado tratamento para hipertensão.");
        faltaPassada(camila, ana, hoje.minusDays(3), "15:00", "Retorno de exames");

        // ------------------------------------------------------------ consultas futuras
        consultaService.registrarRotina(new ConsultaRotinaRequest(joao, ana, hoje.plusDays(1), LocalTime.of(9, 0), "Retorno cardiológico com clínico"));
        UUID consultaMaria = consultaService.registrarRotina(new ConsultaRotinaRequest(maria, ana, hoje.plusDays(1), LocalTime.of(10, 0), "Resultado de exames")).getId();
        consultaService.confirmar(consultaMaria);
        UUID consultaTiago = consultaService.registrarRotina(new ConsultaRotinaRequest(tiago, bruno, hoje.plusDays(2), LocalTime.of(14, 0), "Tosse persistente")).getId();
        consultaService.cancelar(consultaTiago);
        consultaService.registrarRotina(new ConsultaRotinaRequest(beatriz, bruno, hoje.plusDays(3), LocalTime.of(8, 30), "Acompanhamento da enxaqueca"));
        consultaService.encaminhar(new EncaminhamentoRequest(rotinaLucas, eduardo, Especialidade.ORTOPEDIA, hoje.plusDays(4), LocalTime.of(10, 0)));

        // ------------------------------------------------------------ procedimentos cirúrgicos
        procedimentoPassado(helena, fernanda, 1, hoje.minusDays(8), "07:30", 90,
                "Colecistectomia videolaparoscópica", "Eletiva",
                "Procedimento sem intercorrências. Alta prevista em 24h.");
        UUID cirurgiaJoao = procedimentoService.registrar(new ProcedimentoCirurgicoRequest(joao, fernanda, 1,
                hoje.plusDays(2), LocalTime.of(8, 0), 120, "Herniorrafia inguinal", "Eletiva")).getId();
        procedimentoService.registrarObservacaoPre(cirurgiaJoao, "Jejum de 8 horas. Suspender anticoagulante 5 dias antes.");
        procedimentoService.registrar(new ProcedimentoCirurgicoRequest(lucas, gustavo, 2,
                hoje.plusDays(2), LocalTime.of(8, 0), 90, "Artroscopia de joelho", "Eletiva"));
        UUID cirurgiaCancelada = procedimentoService.registrar(new ProcedimentoCirurgicoRequest(camila, gustavo, 1,
                hoje.plusDays(5), LocalTime.of(13, 0), 60, "Retirada de pino", "Eletiva")).getId();
        procedimentoService.cancelar(cirurgiaCancelada);

        // ------------------------------------------------------------ emergências (agora)
        UUID emergenciaRafael = emergenciaService.registrar(new EmergenciaRequest(rafael, bruno, Prioridade.CRITICA)).getId();
        emergenciaService.iniciar(emergenciaRafael);
        emergenciaService.registrarObservacoes(emergenciaRafael, "Dor torácica intensa. Paciente estabilizado e encaminhado para internação.");
        emergenciaService.registrar(new EmergenciaRequest(tiago, eduardo, Prioridade.BAIXA));
        UUID emergenciaCamila = emergenciaService.registrar(new EmergenciaRequest(camila, ana, Prioridade.ALTA)).getId();
        emergenciaService.iniciar(emergenciaCamila);
        emergenciaService.concluir(emergenciaCamila);

        // ------------------------------------------------------------ internações
        internacaoService.registrar(new InternacaoRequest(rafael, bruno, 101, hoje.plusDays(5), "Observação cardiológica"));
        internacaoService.registrar(new InternacaoRequest(helena, ana, 102, hoje.plusDays(2), "Pós-operatório de colecistectomia"));
        internacaoService.registrar(new InternacaoRequest(maria, daniela, 202, hoje.plusDays(3), "Investigação de crise convulsiva"));
        UUID internacaoBeatriz = internacaoService.registrar(new InternacaoRequest(beatriz, bruno, 201, hoje.plusDays(1), "Hidratação venosa")).getId();
        internacaoService.registrarAlta(internacaoBeatriz);

        log.info("Seeder: concluído ({} pacientes, {} profissionais, {} atendimentos).",
                pacienteService.listar(null).size(),
                profissionalService.listar(null, (String) null).size(),
                atendimentoService.filtrar(null, null, null, null).size());
    }

    // ---------------------------------------------------------------- auxiliares

    private UUID paciente(String nome, String cpf, String nascimento, String telefone, String endereco, String email) {
        Paciente paciente = pacienteService.cadastrar(new PacienteRequest(nome, cpf, LocalDate.parse(nascimento), telefone, endereco, email));
        return paciente.getId();
    }

    private UUID profissional(String categoria, String nome, String registro, String telefone, String email,
                              Especialidade especialidade, String atuacaoCirurgica) {
        ProfissionalSaude profissional = profissionalService.cadastrar(new ProfissionalRequest(
                categoria, nome, registro, telefone, email, especialidade, atuacaoCirurgica));
        return profissional.getId();
    }

    private UUID consultaPassada(UUID pacienteId, UUID clinicoId, LocalDate data, String horario,
                                 String motivo, String observacoes) {
        return atendimentoService.registrar(pacienteId, clinicoId, (paciente, profissional) -> {
            ConsultaRotina consulta = new ConsultaRotina(paciente, profissional, data, LocalTime.parse(horario), motivo);
            consulta.iniciar();
            consulta.registrarObservacoes(observacoes);
            consulta.concluir();
            atendimentoService.registrarNoHistorico(consulta, "Consulta: " + observacoes);
            return consulta;
        }).getId();
    }

    private void faltaPassada(UUID pacienteId, UUID clinicoId, LocalDate data, String horario, String motivo) {
        atendimentoService.registrar(pacienteId, clinicoId, (paciente, profissional) -> {
            ConsultaRotina consulta = new ConsultaRotina(paciente, profissional, data, LocalTime.parse(horario), motivo);
            consulta.informarAusencia();
            return consulta;
        });
    }

    private void especializadaPassada(UUID consultaOrigemId, UUID especialistaId, Especialidade especialidade,
                                      LocalDate data, String horario, String observacoes) {
        ConsultaRotina origemDetached = (ConsultaRotina) consultaService.buscarPorId(consultaOrigemId);
        atendimentoService.registrar(origemDetached.getPaciente().getId(), especialistaId, (paciente, especialista) -> {
            ConsultaRotina origem = atendimentoService.buscarPorId(ConsultaRotina.class, consultaOrigemId, "Consulta de rotina");
            var consulta = origem.encaminhar(especialista, especialidade, data, LocalTime.parse(horario));
            consulta.iniciar();
            consulta.registrarObservacoes(observacoes);
            consulta.concluir();
            atendimentoService.registrarNoHistorico(consulta, "Consulta especializada: " + observacoes);
            return consulta;
        });
    }

    private void procedimentoPassado(UUID pacienteId, UUID cirurgiaoId, int numeroSala, LocalDate data, String horario,
                                     int duracao, String descricao, String tipo, String observacaoPos) {
        var sala = salaService.buscarPorNumero(numeroSala);
        atendimentoService.registrar(pacienteId, cirurgiaoId, (paciente, profissional) -> {
            ProcedimentoCirurgico procedimento = new ProcedimentoCirurgico(paciente, profissional, sala,
                    data, LocalTime.parse(horario), duracao, descricao, tipo);
            procedimentoService.verificarSalaDisponivel(procedimento);
            procedimento.iniciar();
            procedimento.registrarInicioEfetivo(data, LocalTime.parse(horario));
            procedimento.concluir();
            procedimento.registrarObservacaoPos(observacaoPos);
            atendimentoService.registrarNoHistorico(procedimento, "Cirurgia (" + descricao + ") Pós-operatório: " + observacaoPos);
            return procedimento;
        });
    }
}