package com.smartq.hospital.repository;

import com.smartq.hospital.model.entity.DoctorEntity;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DoctorRepository extends JpaRepository<DoctorEntity, String> {
    List<DoctorEntity> findByDepartmentId(String departmentId);
    boolean existsByEmailIgnoreCase(String email);
}
