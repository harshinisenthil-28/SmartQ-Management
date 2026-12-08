package com.smartq.hospital.service;

import com.smartq.hospital.dto.HospitalDtos.*;
import com.smartq.hospital.exception.ApiException;
import com.smartq.hospital.model.entity.*;
import com.smartq.hospital.model.enums.*;
import com.smartq.hospital.repository.*;
import com.smartq.hospital.security.AuthenticatedUserPrincipal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class HospitalService {

    private final DepartmentRepository departmentRepository;
    private final DoctorRepository doctorRepository;
    private final ReceptionistRepository receptionistRepository;
    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final QueueTokenRepository queueTokenRepository;
    private final HospitalSettingsRepository settingsRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final NotificationService notificationService;

    public HospitalService(
        DepartmentRepository departmentRepository,
        DoctorRepository doctorRepository,
        ReceptionistRepository receptionistRepository,
        PatientRepository patientRepository,
        AppointmentRepository appointmentRepository,
        QueueTokenRepository queueTokenRepository,
        HospitalSettingsRepository settingsRepository,
        UserRepository userRepository,
        PasswordEncoder passwordEncoder,
        NotificationService notificationService
    ) {
        this.departmentRepository = departmentRepository;
        this.doctorRepository = doctorRepository;
        this.receptionistRepository = receptionistRepository;
        this.patientRepository = patientRepository;
        this.appointmentRepository = appointmentRepository;
        this.queueTokenRepository = queueTokenRepository;
        this.settingsRepository = settingsRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.notificationService = notificationService;
    }

    public BootstrapResponse getBootstrapData(AuthenticatedUserPrincipal principal) {
        List<DepartmentEntity> departments = departmentRepository.findAll();
        List<DoctorEntity> doctors = doctorRepository.findAll();
        List<ReceptionistEntity> receptionists = principal.role() == Role.ADMIN
            ? receptionistRepository.findAll()
            : List.of();
        List<PatientEntity> allPatients = patientRepository.findAll();
        List<PatientEntity> visiblePatients = principal.role() == Role.PATIENT
            ? allPatients.stream().filter(p -> p.getId().equals(principal.profileId())).toList()
            : allPatients;
        List<AppointmentEntity> allAppointments = appointmentRepository.findAllByOrderByCreatedAtDesc();
        List<AppointmentEntity> visibleAppointments = principal.role() == Role.PATIENT
            ? allAppointments.stream().filter(a -> a.getPatientId().equals(principal.profileId())).toList()
            : allAppointments;
        List<QueueTokenEntity> tokens = queueTokenRepository.findAll();
        List<NotificationEntity> notifications = notificationService.getForPrincipal(principal);
        List<String> pausedDoctorIds = doctors.stream()
            .filter(DoctorEntity::isQueuePaused)
            .map(DoctorEntity::getId)
            .toList();
        HospitalSettingsEntity settings = getSettings();

        return new BootstrapResponse(
            departments,
            doctors,
            receptionists,
            visiblePatients,
            visibleAppointments,
            tokens,
            notifications,
            pausedDoctorIds,
            settings,
            buildHistoricalAnalytics(tokens, allPatients)
        );
    }

    public HospitalSettingsEntity getSettings() {
        return settingsRepository.findById(1L)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Hospital settings not initialized"));
    }

    // --- DEPARTMENTS ---
    public List<DepartmentEntity> getDepartments() {
        return departmentRepository.findAll();
    }

    @Transactional
    public DepartmentEntity createDepartment(DepartmentRequest req) {
        String code = req.code().trim().toUpperCase();
        if (code.length() > 3) code = code.substring(0, 3);
        if (departmentRepository.existsByCodeIgnoreCase(code)) {
            throw new ApiException(HttpStatus.CONFLICT, "Department code already exists.");
        }
        DepartmentEntity dept = new DepartmentEntity();
        dept.setId("dept-" + UUID.randomUUID().toString().substring(0, 8));
        dept.setCode(code);
        dept.setName(req.name().trim());
        dept.setDescription(req.description().trim());
        dept.setIconName(req.iconName() != null && !req.iconName().isBlank() ? req.iconName() : "Stethoscope");
        dept.setActive(req.isActive() == null || req.isActive());
        return departmentRepository.save(dept);
    }

    @Transactional
    public DepartmentEntity updateDepartment(String id, DepartmentRequest req) {
        DepartmentEntity dept = departmentRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Department not found"));
        dept.setCode(req.code().trim().toUpperCase());
        dept.setName(req.name().trim());
        dept.setDescription(req.description().trim());
        if (req.iconName() != null && !req.iconName().isBlank()) {
            dept.setIconName(req.iconName());
        }
        if (req.isActive() != null) {
            dept.setActive(req.isActive());
        }
        DepartmentEntity saved = departmentRepository.save(dept);

        List<DoctorEntity> deptDocs = doctorRepository.findByDepartmentId(id);
        deptDocs.forEach(d -> d.setDepartmentName(saved.getName()));
        doctorRepository.saveAll(deptDocs);
        return saved;
    }

    // --- DOCTORS ---
    public List<DoctorEntity> getDoctors() {
        return doctorRepository.findAll();
    }

    @Transactional
    public DoctorEntity createDoctor(DoctorRequest req) {
        DepartmentEntity dept = departmentRepository.findById(req.departmentId())
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid department"));
        String email = req.email().trim().toLowerCase();
        if (doctorRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "A doctor with this email already exists.");
        }

        DoctorEntity doc = new DoctorEntity();
        doc.setId("doc-" + UUID.randomUUID().toString().substring(0, 8));
        doc.setName(req.name().trim());
        doc.setEmail(email);
        doc.setPhone(req.phone().trim());
        doc.setSpecialization(req.specialization().trim());
        doc.setExperience(req.experience() != null && !req.experience().isBlank()
            ? req.experience().trim() : "5+ Years Experience");
        doc.setDepartmentId(dept.getId());
        doc.setDepartmentName(dept.getName());
        doc.setConsultationHours(req.consultationHours().trim());
        doc.setAvailabilityStatus(req.availabilityStatus() != null
            ? req.availabilityStatus() : DoctorAvailability.AVAILABLE);
        doc.setRoomNumber(req.roomNumber() != null && !req.roomNumber().isBlank()
            ? req.roomNumber().trim() : "OPD-105");
        doc.setActive(req.isActive() == null || req.isActive());
        DoctorEntity saved = doctorRepository.save(doc);

        if (!userRepository.existsByEmailIgnoreCase(email)) {
            UserEntity user = new UserEntity();
            user.setId("usr-" + saved.getId());
            user.setName(saved.getName());
            user.setEmail(email);
            user.setPhone(saved.getPhone());
            user.setRole(Role.DOCTOR);
            user.setLinkedProfileId(saved.getId());
            user.setPasswordHash(passwordEncoder.encode("Demo@123"));
            user.setActive(saved.isActive());
            userRepository.save(user);
        }
        return saved;
    }

    @Transactional
    public DoctorEntity updateDoctor(String id, DoctorRequest req) {
        DoctorEntity doc = doctorRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Doctor not found"));
        DepartmentEntity dept = departmentRepository.findById(req.departmentId())
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid department"));

        doc.setName(req.name().trim());
        doc.setEmail(req.email().trim().toLowerCase());
        doc.setPhone(req.phone().trim());
        doc.setSpecialization(req.specialization().trim());
        if (req.experience() != null && !req.experience().isBlank()) {
            doc.setExperience(req.experience().trim());
        }
        doc.setDepartmentId(dept.getId());
        doc.setDepartmentName(dept.getName());
        doc.setConsultationHours(req.consultationHours().trim());
        if (req.availabilityStatus() != null) {
            doc.setAvailabilityStatus(req.availabilityStatus());
            if (req.availabilityStatus() == DoctorAvailability.UNAVAILABLE) {
                notificationService.createNotification(
                    Role.PATIENT,
                    null,
                    "ALERT",
                    "Doctor Availability Changed",
                    doc.getName() + " is currently unavailable. Please check queue updates."
                );
            }
        }
        if (req.roomNumber() != null && !req.roomNumber().isBlank()) {
            doc.setRoomNumber(req.roomNumber().trim());
        }
        if (req.isActive() != null) {
            doc.setActive(req.isActive());
        }
        return doctorRepository.save(doc);
    }

    // --- RECEPTIONISTS ---
    public List<ReceptionistEntity> getReceptionists() {
        return receptionistRepository.findAll();
    }

    @Transactional
    public ReceptionistEntity createReceptionist(ReceptionistRequest req) {
        String email = req.email().trim().toLowerCase();
        if (receptionistRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "Receptionist with this email already exists.");
        }
        ReceptionistEntity rec = new ReceptionistEntity();
        rec.setId("rec-" + UUID.randomUUID().toString().substring(0, 8));
        rec.setEmployeeId(String.format("REC-%03d", receptionistRepository.count() + 1));
        rec.setName(req.name().trim());
        rec.setEmail(email);
        rec.setPhone(req.phone().trim());
        rec.setDesk(req.desk().trim());
        rec.setShift(req.shift() != null && !req.shift().isBlank()
            ? req.shift().trim() : "Morning (08:00 AM – 04:00 PM)");
        rec.setActive(req.isActive() == null || req.isActive());
        ReceptionistEntity saved = receptionistRepository.save(rec);

        if (!userRepository.existsByEmailIgnoreCase(email)) {
            UserEntity user = new UserEntity();
            user.setId("usr-" + saved.getId());
            user.setName(saved.getName());
            user.setEmail(email);
            user.setPhone(saved.getPhone());
            user.setRole(Role.RECEPTIONIST);
            user.setLinkedProfileId(saved.getId());
            user.setPasswordHash(passwordEncoder.encode("Demo@123"));
            user.setActive(saved.isActive());
            userRepository.save(user);
        }
        return saved;
    }

    @Transactional
    public ReceptionistEntity updateReceptionist(String id, ReceptionistRequest req) {
        ReceptionistEntity rec = receptionistRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Receptionist not found"));
        rec.setName(req.name().trim());
        rec.setEmail(req.email().trim().toLowerCase());
        rec.setPhone(req.phone().trim());
        rec.setDesk(req.desk().trim());
        if (req.shift() != null && !req.shift().isBlank()) {
            rec.setShift(req.shift().trim());
        }
        if (req.isActive() != null) {
            rec.setActive(req.isActive());
        }
        return receptionistRepository.save(rec);
    }

    // --- PATIENTS ---
    public List<PatientEntity> getPatients() {
        return patientRepository.findAll();
    }

    @Transactional
    public PatientEntity createPatient(PatientRequest req) {
        String email = req.email().trim().toLowerCase();
        if (patientRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "A patient with this email already exists.");
        }
        PatientEntity pat = new PatientEntity();
        pat.setId("pat-" + UUID.randomUUID().toString().substring(0, 8));
        pat.setPatientCode("PAT-" + (1001 + patientRepository.count()));
        pat.setName(req.name().trim());
        pat.setEmail(email);
        pat.setPhone(req.phone().trim());
        pat.setGender(req.gender().trim());
        pat.setDob(req.dob().trim());
        pat.setRegistrationDate(LocalDate.now().toString());
        PatientEntity saved = patientRepository.save(pat);

        if (!userRepository.existsByEmailIgnoreCase(email)) {
            UserEntity user = new UserEntity();
            user.setId("usr-" + saved.getId());
            user.setName(saved.getName());
            user.setEmail(email);
            user.setPhone(saved.getPhone());
            user.setRole(Role.PATIENT);
            user.setLinkedProfileId(saved.getId());
            user.setPasswordHash(passwordEncoder.encode("Demo@123"));
            user.setActive(true);
            userRepository.save(user);
        }

        notificationService.createNotification(
            Role.RECEPTIONIST,
            null,
            "ALERT",
            "New Patient Registered",
            saved.getName() + " (" + saved.getPatientCode() + ") registered in the system."
        );
        return saved;
    }

    // --- APPOINTMENTS ---
    public List<AppointmentEntity> getAppointments() {
        return appointmentRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional
    public AppointmentEntity bookAppointment(AppointmentRequest req, AuthenticatedUserPrincipal principal) {
        String resolvedPatientId = (req.patientId() != null && !req.patientId().isBlank())
            ? req.patientId()
            : principal.profileId();

        PatientEntity patient = patientRepository.findById(resolvedPatientId)
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid patient selection."));
        DoctorEntity doctor = doctorRepository.findById(req.doctorId())
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid doctor selection."));
        DepartmentEntity dept = departmentRepository.findById(req.departmentId())
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Invalid department selection."));

        boolean conflict = appointmentRepository.existsByDoctorIdAndDateAndTimeSlotAndStatusNot(
            doctor.getId(), req.date(), req.timeSlot(), AppointmentStatus.CANCELLED
        );
        if (conflict) {
            throw new ApiException(HttpStatus.CONFLICT, "Selected time slot is already booked. Please choose another slot.");
        }

        AppointmentEntity apt = new AppointmentEntity();
        apt.setId("APT-" + (2050 + appointmentRepository.count()));
        apt.setPatientId(patient.getId());
        apt.setPatientName(patient.getName());
        apt.setDoctorId(doctor.getId());
        apt.setDoctorName(doctor.getName());
        apt.setDepartmentId(dept.getId());
        apt.setDepartmentName(dept.getName());
        apt.setDate(req.date());
        apt.setTimeSlot(req.timeSlot());
        apt.setReason(req.reason() != null && !req.reason().isBlank() ? req.reason().trim() : "OPD Consultation");
        apt.setStatus(AppointmentStatus.CONFIRMED);
        apt.setCreatedAt(Instant.now());
        AppointmentEntity saved = appointmentRepository.save(apt);

        notificationService.createNotification(
            Role.PATIENT,
            patient.getId(),
            "APPOINTMENT",
            "Appointment Confirmed",
            "Appointment " + saved.getId() + " with " + doctor.getName() + " (" + dept.getName() + ") booked for " + saved.getDate() + " at " + saved.getTimeSlot() + "."
        );
        notificationService.createNotification(
            Role.RECEPTIONIST,
            null,
            "APPOINTMENT",
            "New Appointment Booked",
            patient.getName() + " booked " + saved.getId() + " with " + doctor.getName() + " on " + saved.getDate() + " (" + saved.getTimeSlot() + ")."
        );
        return saved;
    }

    @Transactional
    public AppointmentEntity cancelAppointment(String id, AuthenticatedUserPrincipal principal) {
        AppointmentEntity apt = appointmentRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Appointment not found"));
        if (principal.role() == Role.PATIENT && !apt.getPatientId().equals(principal.profileId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only cancel your own appointments.");
        }
        apt.setStatus(AppointmentStatus.CANCELLED);
        AppointmentEntity saved = appointmentRepository.save(apt);

        notificationService.createNotification(
            Role.PATIENT,
            apt.getPatientId(),
            "APPOINTMENT",
            "Appointment Cancelled",
            "Appointment " + saved.getId() + " with " + saved.getDoctorName() + " on " + saved.getDate() + " was cancelled."
        );
        return saved;
    }

    @Transactional
    public HospitalSettingsEntity updateSettings(SettingsRequest req) {
        HospitalSettingsEntity settings = getSettings();
        settings.setHospitalName(req.hospitalName().trim());
        if (req.hospitalCode() != null) settings.setHospitalCode(req.hospitalCode().trim());
        if (req.address() != null) settings.setAddress(req.address().trim());
        if (req.phone() != null) settings.setPhone(req.phone().trim());
        if (req.email() != null) settings.setEmail(req.email().trim());
        if (req.defaultConsultationMinutes() != null) {
            settings.setDefaultConsultationMinutes(req.defaultConsultationMinutes());
        }
        if (req.enableQueueAlerts() != null) settings.setEnableQueueAlerts(req.enableQueueAlerts());
        if (req.enableAppointmentReminders() != null) {
            settings.setEnableAppointmentReminders(req.enableAppointmentReminders());
        }
        if (req.allowWalkInTokens() != null) settings.setAllowWalkInTokens(req.allowWalkInTokens());
        if (req.maxTokensPerDoctor() != null) settings.setMaxTokensPerDoctor(req.maxTokensPerDoctor());
        return settingsRepository.save(settings);
    }

    private Map<String, Object> buildHistoricalAnalytics(
        List<QueueTokenEntity> tokens,
        List<PatientEntity> patients
    ) {
        long completedToday = tokens.stream().filter(t -> t.getStatus() == TokenStatus.COMPLETED).count();
        long cancelledToday = tokens.stream().filter(t -> t.getStatus() == TokenStatus.CANCELLED).count();

        List<Map<String, Object>> daily = List.of(
            Map.of("day", "Mon", "registrations", 42, "completed", 38, "cancelled", 3),
            Map.of("day", "Tue", "registrations", 48, "completed", 44, "cancelled", 2),
            Map.of("day", "Wed", "registrations", 51, "completed", 46, "cancelled", 4),
            Map.of("day", "Thu", "registrations", 45, "completed", 41, "cancelled", 2),
            Map.of("day", "Fri", "registrations", 56, "completed", 50, "cancelled", 3),
            Map.of("day", "Sat", "registrations", 62, "completed", 55, "cancelled", 4),
            Map.of("day", "Today", "registrations", patients.size(), "completed", completedToday, "cancelled", cancelledToday)
        );

        List<Map<String, Object>> monthly = List.of(
            Map.of("month", "Jul", "patients", 890, "consultations", 840),
            Map.of("month", "Aug", "patients", 960, "consultations", 912),
            Map.of("month", "Sep", "patients", 1020, "consultations", 970),
            Map.of("month", "Oct", "patients", 1110, "consultations", 1055),
            Map.of("month", "Nov", "patients", 1185, "consultations", 1120),
            Map.of("month", "Dec", "patients", 1240, "consultations", 1180)
        );

        return Map.of("dailyRegistrations", daily, "monthlyRegistrations", monthly);
    }
}
