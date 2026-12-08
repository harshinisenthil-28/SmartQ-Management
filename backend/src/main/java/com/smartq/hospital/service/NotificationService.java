package com.smartq.hospital.service;

import com.smartq.hospital.exception.ApiException;
import com.smartq.hospital.model.entity.NotificationEntity;
import com.smartq.hospital.model.enums.Role;
import com.smartq.hospital.repository.NotificationRepository;
import com.smartq.hospital.security.AuthenticatedUserPrincipal;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Transactional
    public NotificationEntity createNotification(
        Role targetRole,
        String targetUserId,
        String category,
        String title,
        String message
    ) {
        NotificationEntity entity = new NotificationEntity();
        entity.setId("notif-" + UUID.randomUUID().toString().substring(0, 8));
        entity.setTargetRole(targetRole);
        entity.setTargetUserId(targetUserId);
        entity.setCategory(category);
        entity.setTitle(title);
        entity.setMessage(message);
        entity.setReadFlag(false);
        entity.setCreatedAt(Instant.now());
        return notificationRepository.save(entity);
    }

    public List<NotificationEntity> getForPrincipal(AuthenticatedUserPrincipal principal) {
        return notificationRepository.findByTargetRoleOrderByCreatedAtDesc(principal.role()).stream()
            .filter(n -> n.getTargetUserId() == null || n.getTargetUserId().equals(principal.profileId()))
            .toList();
    }

    @Transactional
    public NotificationEntity markAsRead(String id) {
        NotificationEntity entity = notificationRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Notification not found"));
        entity.setReadFlag(true);
        return notificationRepository.save(entity);
    }

    @Transactional
    public void markAllAsRead(AuthenticatedUserPrincipal principal) {
        List<NotificationEntity> list = getForPrincipal(principal);
        list.forEach(n -> n.setReadFlag(true));
        notificationRepository.saveAll(list);
    }
}
