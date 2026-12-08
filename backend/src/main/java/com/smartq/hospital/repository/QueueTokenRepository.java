package com.smartq.hospital.repository;

import com.smartq.hospital.model.entity.QueueTokenEntity;
import com.smartq.hospital.model.enums.TokenStatus;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface QueueTokenRepository extends JpaRepository<QueueTokenEntity, String> {
    List<QueueTokenEntity> findByDoctorIdAndSessionDateOrderBySequenceOrderAsc(
        String doctorId,
        String sessionDate
    );

    boolean existsByPatientIdAndDoctorIdAndSessionDateAndStatusIn(
        String patientId,
        String doctorId,
        String sessionDate,
        Collection<TokenStatus> statuses
    );
}
