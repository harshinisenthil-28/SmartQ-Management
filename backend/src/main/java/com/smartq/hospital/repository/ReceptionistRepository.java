package com.smartq.hospital.repository;

import com.smartq.hospital.model.entity.ReceptionistEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReceptionistRepository extends JpaRepository<ReceptionistEntity, String> {
    boolean existsByEmailIgnoreCase(String email);
}
