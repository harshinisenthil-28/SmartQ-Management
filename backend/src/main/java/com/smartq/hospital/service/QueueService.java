package com.smartq.hospital.service;

import com.smartq.hospital.dto.HospitalDtos.GenerateTokenRequest;
import com.smartq.hospital.dto.HospitalDtos.PriorityRequest;
import com.smartq.hospital.exception.ApiException;
import com.smartq.hospital.model.entity.*;
import com.smartq.hospital.model.enums.*;
import com.smartq.hospital.repository.*;
import com.smartq.hospital.security.AuthenticatedUserPrincipal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class QueueService {

    private static final Pattern NUMBER_SUFFIX = Pattern.compile("(\\d+)$");

    private final QueueTokenRepository tokenRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final DepartmentRepository departmentRepository;
    private final AppointmentRepository appointmentRepository;
    private final HospitalSettingsRepository settingsRepository;
    private final NotificationService notificationService;

    public QueueService(
        QueueTokenRepository tokenRepository,
        PatientRepository patientRepository,
        DoctorRepository doctorRepository,
        DepartmentRepository departmentRepository,
        AppointmentRepository appointmentRepository,
        HospitalSettingsRepository settingsRepository,
        NotificationService notificationService
    ) {
        this.tokenRepository = tokenRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.departmentRepository = departmentRepository;
        this.appointmentRepository = appointmentRepository;
        this.settingsRepository = settingsRepository;
        this.notificationService = notificationService;
    }

    public List<QueueTokenEntity> getAllTokens() {
        return tokenRepository.findAll();
    }

    @Transactional
    public QueueTokenEntity generateToken(GenerateTokenRequest req, AuthenticatedUserPrincipal principal) {
        String resolvedPatientId = (req.patientId() != null && !req.patientId().isBlank())
            ? req.patientId()
            : principal.profileId();

        PatientEntity patient = patientRepository.findById(resolvedPatientId)
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Please select a valid patient."));
        DoctorEntity doctor = doctorRepository.findById(req.doctorId())
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Please select a valid doctor."));
        DepartmentEntity dept = departmentRepository.findById(doctor.getDepartmentId())
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Doctor department not found."));

        if (!doctor.isActive() || doctor.getAvailabilityStatus() == DoctorAvailability.UNAVAILABLE) {
            throw new ApiException(HttpStatus.BAD_REQUEST, doctor.getName() + " is currently unavailable for token generation.");
        }
        if (doctor.isQueuePaused()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, doctor.getName() + "'s queue is currently paused.");
        }

        String today = LocalDate.now().toString();
        boolean hasActive = tokenRepository.existsByPatientIdAndDoctorIdAndSessionDateAndStatusIn(
            patient.getId(),
            doctor.getId(),
            today,
            List.of(TokenStatus.WAITING, TokenStatus.CALLED, TokenStatus.IN_CONSULTATION)
        );
        if (hasActive) {
            throw new ApiException(HttpStatus.CONFLICT, patient.getName() + " already holds an active token with " + doctor.getName() + ".");
        }

        List<QueueTokenEntity> docSessionTokens =
            tokenRepository.findByDoctorIdAndSessionDateOrderBySequenceOrderAsc(doctor.getId(), today);

        int maxTokenNum = 100;
        for (QueueTokenEntity t : docSessionTokens) {
            Matcher m = NUMBER_SUFFIX.matcher(t.getTokenNumber());
            if (m.find()) {
                int val = Integer.parseInt(m.group(1));
                if (val > maxTokenNum) maxTokenNum = val;
            }
        }
        String tokenNumber = dept.getCode() + "-" + String.format("%03d", maxTokenNum + 1);

        int maxSeq = tokenRepository.findAll().stream()
            .mapToInt(QueueTokenEntity::getSequenceOrder)
            .max()
            .orElse(0);

        boolean allowPriority = Boolean.TRUE.equals(req.isPriority())
            && (principal.role() == Role.RECEPTIONIST || principal.role() == Role.ADMIN);

        QueueTokenEntity token = new QueueTokenEntity();
        token.setId("tok-" + UUID.randomUUID().toString().substring(0, 8));
        token.setTokenNumber(tokenNumber);
        token.setPatientId(patient.getId());
        token.setPatientName(patient.getName());
        token.setDoctorId(doctor.getId());
        token.setDoctorName(doctor.getName());
        token.setDepartmentId(dept.getId());
        token.setDepartmentName(dept.getName());
        token.setSessionDate(today);
        token.setVisitType(req.visitType() != null && !req.visitType().isBlank() ? req.visitType() : "Online");
        token.setStatus(TokenStatus.WAITING);
        token.setPriority(allowPriority);
        token.setPriorityReason(allowPriority
            ? (req.priorityReason() != null && !req.priorityReason().isBlank()
                ? req.priorityReason().trim() : "Assisted Priority")
            : "");
        token.setSequenceOrder(maxSeq + 1);
        token.setCreatedAt(Instant.now());

        QueueTokenEntity saved = tokenRepository.save(token);

        if (req.appointmentId() != null && !req.appointmentId().isBlank()) {
            appointmentRepository.findById(req.appointmentId()).ifPresent(apt -> {
                apt.setStatus(AppointmentStatus.CHECKED_IN);
                appointmentRepository.save(apt);
            });
        }

        notificationService.createNotification(
            Role.PATIENT,
            patient.getId(),
            "TOKEN",
            "Token Generated Successfully",
            "Token " + tokenNumber + " generated for " + doctor.getName() + " (" + dept.getName() + ")."
        );
        notificationService.createNotification(
            Role.DOCTOR,
            doctor.getId(),
            "QUEUE",
            "New Patient in Queue",
            patient.getName() + " (" + tokenNumber + ") joined your " + dept.getName() + " queue."
        );

        return saved;
    }

    @Transactional
    public QueueTokenEntity callNextPatient(String doctorId) {
        String today = LocalDate.now().toString();
        List<QueueTokenEntity> sortedQueue = getSortedDoctorQueue(doctorId, today);

        QueueTokenEntity activeInRoom = sortedQueue.stream()
            .filter(t -> t.getStatus() == TokenStatus.IN_CONSULTATION)
            .findFirst().orElse(null);
        if (activeInRoom != null) {
            throw new ApiException(HttpStatus.CONFLICT, "Complete " + activeInRoom.getTokenNumber() + " before calling the next patient.");
        }

        QueueTokenEntity alreadyCalled = sortedQueue.stream()
            .filter(t -> t.getStatus() == TokenStatus.CALLED)
            .findFirst().orElse(null);
        if (alreadyCalled != null) {
            throw new ApiException(HttpStatus.CONFLICT, alreadyCalled.getTokenNumber() + " has already been called.");
        }

        QueueTokenEntity nextWaiting = sortedQueue.stream()
            .filter(t -> t.getStatus() == TokenStatus.WAITING)
            .findFirst()
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "No waiting patients in queue."));

        nextWaiting.setStatus(TokenStatus.CALLED);
        nextWaiting.setCalledAt(Instant.now());
        QueueTokenEntity saved = tokenRepository.save(nextWaiting);

        notificationService.createNotification(
            Role.PATIENT,
            saved.getPatientId(),
            "QUEUE",
            "Please Proceed to Consultation Room",
            "Token " + saved.getTokenNumber() + " is being called by " + saved.getDoctorName() + "."
        );
        return saved;
    }

    @Transactional
    public QueueTokenEntity startConsultation(String tokenId) {
        QueueTokenEntity target = tokenRepository.findById(tokenId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Token not found"));

        List<QueueTokenEntity> docQueue = getSortedDoctorQueue(target.getDoctorId(), target.getSessionDate());
        QueueTokenEntity activeInRoom = docQueue.stream()
            .filter(t -> t.getStatus() == TokenStatus.IN_CONSULTATION)
            .findFirst().orElse(null);
        if (activeInRoom != null) {
            throw new ApiException(HttpStatus.CONFLICT, "Only one patient can be in consultation at a time (" + activeInRoom.getTokenNumber() + ").");
        }

        if (target.getStatus() != TokenStatus.CALLED && target.getStatus() != TokenStatus.WAITING) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot start consultation from status " + target.getStatus());
        }

        Instant now = Instant.now();
        target.setStatus(TokenStatus.IN_CONSULTATION);
        if (target.getCalledAt() == null) target.setCalledAt(now);
        target.setConsultationStartTime(now);
        QueueTokenEntity saved = tokenRepository.save(target);

        notificationService.createNotification(
            Role.PATIENT,
            saved.getPatientId(),
            "QUEUE",
            "Consultation Started",
            "Your consultation for token " + saved.getTokenNumber() + " with " + saved.getDoctorName() + " is now underway."
        );
        return saved;
    }

    @Transactional
    public QueueTokenEntity completeConsultation(String tokenId) {
        QueueTokenEntity target = tokenRepository.findById(tokenId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Token not found"));

        if (target.getStatus() != TokenStatus.IN_CONSULTATION) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only an IN_CONSULTATION patient can be completed.");
        }

        target.setStatus(TokenStatus.COMPLETED);
        target.setConsultationEndTime(Instant.now());
        QueueTokenEntity saved = tokenRepository.save(target);

        notificationService.createNotification(
            Role.PATIENT,
            saved.getPatientId(),
            "QUEUE",
            "Consultation Completed",
            "Thank you for visiting! Consultation for token " + saved.getTokenNumber() + " is complete."
        );

        List<QueueTokenEntity> remainingWaiting = getSortedDoctorQueue(saved.getDoctorId(), saved.getSessionDate())
            .stream()
            .filter(t -> t.getStatus() == TokenStatus.WAITING)
            .toList();

        if (!remainingWaiting.isEmpty()) {
            QueueTokenEntity next = remainingWaiting.get(0);
            notificationService.createNotification(
                Role.PATIENT,
                next.getPatientId(),
                "QUEUE",
                "Your Turn Is Approaching",
                "You are next in queue (" + next.getTokenNumber() + ") for " + next.getDoctorName() + "."
            );
        }

        boolean alertsEnabled = settingsRepository.findById(1L)
            .map(HospitalSettingsEntity::isEnableQueueAlerts)
            .orElse(true);

        if (alertsEnabled && remainingWaiting.size() > 1) {
            for (int i = 1; i < remainingWaiting.size(); i++) {
                QueueTokenEntity waitTok = remainingWaiting.get(i);
                notificationService.createNotification(
                    Role.PATIENT,
                    waitTok.getPatientId(),
                    "QUEUE",
                    "Queue Position Updated",
                    saved.getTokenNumber() + " completed. Token " + waitTok.getTokenNumber() + " moved up to position #" + (i + 1) + "."
                );
            }
        }
        return saved;
    }

    @Transactional
    public QueueTokenEntity transitionStatus(
        String tokenId,
        TokenStatus nextStatus,
        AuthenticatedUserPrincipal principal
    ) {
        QueueTokenEntity target = tokenRepository.findById(tokenId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Token not found"));

        if (principal.role() == Role.PATIENT) {
            if (!target.getPatientId().equals(principal.profileId()) || nextStatus != TokenStatus.CANCELLED) {
                throw new ApiException(HttpStatus.FORBIDDEN, "Patients can only cancel their own active tokens.");
            }
        }

        List<TokenStatus> allowed = switch (target.getStatus()) {
            case WAITING -> List.of(TokenStatus.CALLED, TokenStatus.SKIPPED, TokenStatus.NO_SHOW, TokenStatus.CANCELLED);
            case CALLED -> List.of(TokenStatus.IN_CONSULTATION, TokenStatus.SKIPPED, TokenStatus.NO_SHOW, TokenStatus.CANCELLED);
            case SKIPPED -> List.of(TokenStatus.WAITING, TokenStatus.CANCELLED);
            default -> List.of();
        };

        if (!allowed.contains(nextStatus)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Transition from " + target.getStatus() + " to " + nextStatus + " is not permitted.");
        }

        if (nextStatus == TokenStatus.CALLED && target.getCalledAt() == null) {
            target.setCalledAt(Instant.now());
        }
        target.setStatus(nextStatus);
        QueueTokenEntity saved = tokenRepository.save(target);

        notificationService.createNotification(
            Role.PATIENT,
            saved.getPatientId(),
            "QUEUE",
            "Token " + nextStatus.name().replace("_", " "),
            "Your token " + saved.getTokenNumber() + " status was updated to " + nextStatus.name().replace("_", " ") + "."
        );
        return saved;
    }

    @Transactional
    public QueueTokenEntity setPriority(String tokenId, PriorityRequest req) {
        QueueTokenEntity target = tokenRepository.findById(tokenId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Token not found"));

        target.setPriority(req.isPriority());
        target.setPriorityReason(req.isPriority()
            ? (req.priorityReason() != null && !req.priorityReason().isBlank()
                ? req.priorityReason().trim() : "Assisted Priority")
            : "");
        QueueTokenEntity saved = tokenRepository.save(target);

        notificationService.createNotification(
            Role.DOCTOR,
            saved.getDoctorId(),
            "ALERT",
            req.isPriority() ? "Priority Patient Flagged" : "Priority Flag Removed",
            saved.getTokenNumber() + " (" + saved.getPatientName() + ") "
                + (req.isPriority() ? "marked as Priority (" + saved.getPriorityReason() + ")" : "returned to normal priority")
                + "."
        );
        return saved;
    }

    @Transactional
    public DoctorEntity togglePauseQueue(String doctorId) {
        DoctorEntity doc = doctorRepository.findById(doctorId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Doctor not found"));
        doc.setQueuePaused(!doc.isQueuePaused());
        return doctorRepository.save(doc);
    }

    private List<QueueTokenEntity> getSortedDoctorQueue(String doctorId, String sessionDate) {
        return tokenRepository.findByDoctorIdAndSessionDateOrderBySequenceOrderAsc(doctorId, sessionDate)
            .stream()
            .sorted(Comparator
                .comparingInt((QueueTokenEntity t) -> switch (t.getStatus()) {
                    case IN_CONSULTATION -> 0;
                    case CALLED -> 1;
                    case WAITING -> 2;
                    default -> 3;
                })
                .thenComparing((QueueTokenEntity t) -> !t.isPriority())
                .thenComparingInt(QueueTokenEntity::getSequenceOrder)
            )
            .toList();
    }
}
