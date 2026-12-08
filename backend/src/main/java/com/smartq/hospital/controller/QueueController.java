package com.smartq.hospital.controller;

import com.smartq.hospital.dto.HospitalDtos.GenerateTokenRequest;
import com.smartq.hospital.dto.HospitalDtos.PriorityRequest;
import com.smartq.hospital.model.entity.DoctorEntity;
import com.smartq.hospital.model.entity.QueueTokenEntity;
import com.smartq.hospital.model.enums.TokenStatus;
import com.smartq.hospital.security.AuthenticatedUserPrincipal;
import com.smartq.hospital.service.QueueService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/tokens")
@Tag(name = "Queue & Token Management", description = "Digital token generation, queue transitions, priority handling, and pause/resume")
public class QueueController {

    private final QueueService queueService;

    public QueueController(QueueService queueService) {
        this.queueService = queueService;
    }

    @GetMapping
    @Operation(summary = "List all queue tokens")
    public ResponseEntity<List<QueueTokenEntity>> listTokens() {
        return ResponseEntity.ok(queueService.getAllTokens());
    }

    @PostMapping
    @Operation(summary = "Generate a sequential doctor-wise OPD token (online or walk-in)")
    public ResponseEntity<QueueTokenEntity> generateToken(
        @Valid @RequestBody GenerateTokenRequest req,
        @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(queueService.generateToken(req, principal));
    }

    @PostMapping("/doctor/{doctorId}/call-next")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    @Operation(summary = "Call the next eligible waiting patient in a doctor's queue")
    public ResponseEntity<QueueTokenEntity> callNextPatient(@PathVariable String doctorId) {
        return ResponseEntity.ok(queueService.callNextPatient(doctorId));
    }

    @PatchMapping("/{id}/start")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    @Operation(summary = "Start consultation for a called/waiting token (enforces single active consultation)")
    public ResponseEntity<QueueTokenEntity> startConsultation(@PathVariable String id) {
        return ResponseEntity.ok(queueService.startConsultation(id));
    }

    @PatchMapping("/{id}/complete")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    @Operation(summary = "Complete an active consultation and notify waiting patients")
    public ResponseEntity<QueueTokenEntity> completeConsultation(@PathVariable String id) {
        return ResponseEntity.ok(queueService.completeConsultation(id));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Transition token status (CANCELLED, SKIPPED, NO_SHOW, CALLED, WAITING)")
    public ResponseEntity<QueueTokenEntity> transitionStatus(
        @PathVariable String id,
        @RequestBody Map<String, String> body,
        @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        TokenStatus nextStatus = TokenStatus.valueOf(body.get("status").toUpperCase());
        return ResponseEntity.ok(queueService.transitionStatus(id, nextStatus, principal));
    }

    @PatchMapping("/{id}/priority")
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'ADMIN')")
    @Operation(summary = "Assign or remove controlled priority status (Receptionist/Admin only)")
    public ResponseEntity<QueueTokenEntity> setPriority(
        @PathVariable String id,
        @RequestBody PriorityRequest req
    ) {
        return ResponseEntity.ok(queueService.setPriority(id, req));
    }

    @PatchMapping("/doctor/{doctorId}/pause-toggle")
    @PreAuthorize("hasAnyRole('DOCTOR', 'ADMIN')")
    @Operation(summary = "Pause or resume a doctor's queue")
    public ResponseEntity<DoctorEntity> togglePause(@PathVariable String doctorId) {
        return ResponseEntity.ok(queueService.togglePauseQueue(doctorId));
    }
}
