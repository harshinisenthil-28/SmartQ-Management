package com.smartq.hospital.repository;

import com.smartq.hospital.model.entity.DepartmentEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DepartmentRepository extends JpaRepository<DepartmentEntity, String> {
    boolean existsByCodeIgnoreCase(String code);
}
