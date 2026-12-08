package com.smartq.hospital.repository;

import com.smartq.hospital.model.entity.NotificationEntity;
import com.smartq.hospital.model.enums.Role;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NotificationRepository extends JpaRepository<NotificationEntity, String> {
    List<NotificationEntity> findAllByOrderByCreatedAtDesc();
    List<NotificationEntity> findByTargetRoleOrderByCreatedAtDesc(Role targetRole);
}
