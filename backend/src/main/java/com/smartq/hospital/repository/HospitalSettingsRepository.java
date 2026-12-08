package com.smartq.hospital.repository;

import com.smartq.hospital.model.entity.HospitalSettingsEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HospitalSettingsRepository extends JpaRepository<HospitalSettingsEntity, Long> {
}
