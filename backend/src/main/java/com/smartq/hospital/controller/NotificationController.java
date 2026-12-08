package com.smartq.hospital.controller;

import com.smartq.hospital.model.entity.NotificationEntity;
import com.smartq.hospital.security.AuthenticatedUserPrincipal;
import com.smartq.hospital.service.NotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notifications")
@Tag(name = "Notifications", description = "Role-specific queue and appointment notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    @Operation(summary = "Get notifications for the authenticated user")
    public ResponseEntity<List<NotificationEntity>> list(
        @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        return ResponseEntity.ok(notificationService.getForPrincipal(principal));
    }

    @PatchMapping("/{id}/read")
    @Operation(summary = "Mark a notification as read")
    public ResponseEntity<NotificationEntity> markRead(@PathVariable String id) {
        return ResponseEntity.ok(notificationService.markAsRead(id));
    }

    @PatchMapping("/read-all")
    @Operation(summary = "Mark all notifications as read for current user")
    public ResponseEntity<Map<String, String>> markAllRead(
        @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        notificationService.markAllAsRead(principal);
        return ResponseEntity.ok(Map.of("message", "All notifications marked as read."));
    }
}
