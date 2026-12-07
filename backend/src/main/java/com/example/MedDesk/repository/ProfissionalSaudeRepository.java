package com.example.MedDesk.repository;

import com.example.MedDesk.model.ProfissionalSaude;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface ProfissionalSaudeRepository extends JpaRepository<ProfissionalSaude, UUID> {
}