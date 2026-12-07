package com.example.MedDesk.repository;

import com.example.MedDesk.model.SalaCirurgica;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SalaCirurgicaRepository extends JpaRepository<SalaCirurgica, Integer> {
}