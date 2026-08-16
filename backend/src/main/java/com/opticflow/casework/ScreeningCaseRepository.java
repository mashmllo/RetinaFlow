package com.opticflow.casework;

import java.util.UUID;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ScreeningCaseRepository extends JpaRepository<ScreeningCase, UUID> {
}
