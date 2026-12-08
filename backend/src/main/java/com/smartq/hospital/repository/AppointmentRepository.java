package com.smartq.hospital.repository;

import com.smartq.hospital.model.entity.AppointmentEntity;
import com.smartq.hospital.model.enums.AppointmentStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AppointmentRepository extends JpaRepository<AppointmentEntity, String> {
    List<AppointmentEntity> findAllByOrderByCreatedAtDesc();
    boolean existsByDoctorIdAndDateAndTimeSlotAndStatusNot(
        String doctorId,
        String date,
        String timeSlot,
        AppointmentStatus status
    );
}
