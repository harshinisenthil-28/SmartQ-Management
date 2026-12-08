package com.smartq.hospital.service;

import com.smartq.hospital.dto.AuthDtos.*;
import com.smartq.hospital.exception.ApiException;
import com.smartq.hospital.model.entity.*;
import com.smartq.hospital.model.enums.Role;
import com.smartq.hospital.repository.*;
import com.smartq.hospital.security.AuthenticatedUserPrincipal;
import com.smartq.hospital.security.JwtService;
import java.time.LocalDate;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final ReceptionistRepository receptionistRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final NotificationService notificationService;

    public AuthService(
        UserRepository userRepository,
        PatientRepository patientRepository,
        DoctorRepository doctorRepository,
        ReceptionistRepository receptionistRepository,
        PasswordEncoder passwordEncoder,
        JwtService jwtService,
        NotificationService notificationService
    ) {
        this.userRepository = userRepository;
        this.patientRepository = patientRepository;
        this.doctorRepository = doctorRepository;
        this.receptionistRepository = receptionistRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.notificationService = notificationService;
    }

    public AuthResponse login(LoginRequest req) {
        UserEntity user = userRepository.findByEmailIgnoreCase(req.email().trim())
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));

        if (!user.isActive()) {
            throw new ApiException(HttpStatus.FORBIDDEN, "This account has been deactivated.");
        }

        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, toAuthUserDto(user));
    }

    @Transactional
    public AuthResponse registerPatient(RegisterRequest req) {
        String email = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email) || patientRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }

        String patientId = "pat-" + UUID.randomUUID().toString().substring(0, 8);
        String patientCode = "PAT-" + (1001 + patientRepository.count());

        PatientEntity patient = new PatientEntity();
        patient.setId(patientId);
        patient.setPatientCode(patientCode);
        patient.setName(req.name().trim());
        patient.setEmail(email);
        patient.setPhone(req.phone().trim());
        patient.setGender(req.gender().trim());
        patient.setDob(req.dob().trim());
        patient.setRegistrationDate(LocalDate.now().toString());
        patientRepository.save(patient);

        UserEntity user = new UserEntity();
        user.setId("usr-" + patientId);
        user.setName(patient.getName());
        user.setEmail(email);
        user.setPhone(patient.getPhone());
        user.setRole(Role.PATIENT);
        user.setLinkedProfileId(patientId);
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setActive(true);
        userRepository.save(user);

        notificationService.createNotification(
            Role.RECEPTIONIST,
            null,
            "ALERT",
            "New Patient Registered",
            patient.getName() + " (" + patient.getPatientCode() + ") registered in the system."
        );

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, toAuthUserDto(user));
    }

    public AuthUserDto getCurrentUser(AuthenticatedUserPrincipal principal) {
        UserEntity user = userRepository.findById(principal.userId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));
        return toAuthUserDto(user);
    }

    @Transactional
    public AuthUserDto updateProfile(AuthenticatedUserPrincipal principal, ProfileUpdateRequest req) {
        UserEntity user = userRepository.findById(principal.userId())
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found"));

        user.setName(req.name().trim());
        user.setEmail(req.email().trim().toLowerCase());
        user.setPhone(req.phone().trim());
        userRepository.save(user);

        String profileId = user.getLinkedProfileId();
        if (user.getRole() == Role.PATIENT && profileId != null) {
            patientRepository.findById(profileId).ifPresent(p -> {
                p.setName(user.getName());
                p.setEmail(user.getEmail());
                p.setPhone(user.getPhone());
                if (req.gender() != null && !req.gender().isBlank()) p.setGender(req.gender());
                if (req.dob() != null && !req.dob().isBlank()) p.setDob(req.dob());
                patientRepository.save(p);
            });
        } else if (user.getRole() == Role.DOCTOR && profileId != null) {
            doctorRepository.findById(profileId).ifPresent(d -> {
                d.setName(user.getName());
                d.setEmail(user.getEmail());
                d.setPhone(user.getPhone());
                if (req.consultationHours() != null && !req.consultationHours().isBlank()) {
                    d.setConsultationHours(req.consultationHours());
                }
                doctorRepository.save(d);
            });
        } else if (user.getRole() == Role.RECEPTIONIST && profileId != null) {
            receptionistRepository.findById(profileId).ifPresent(r -> {
                r.setName(user.getName());
                r.setEmail(user.getEmail());
                r.setPhone(user.getPhone());
                if (req.desk() != null && !req.desk().isBlank()) {
                    r.setDesk(req.desk());
                }
                receptionistRepository.save(r);
            });
        }

        return toAuthUserDto(user);
    }

    private AuthUserDto toAuthUserDto(UserEntity user) {
        String profileId = user.getLinkedProfileId() != null ? user.getLinkedProfileId() : user.getId();
        PatientEntity pat = user.getRole() == Role.PATIENT ? patientRepository.findById(profileId).orElse(null) : null;
        DoctorEntity doc = user.getRole() == Role.DOCTOR ? doctorRepository.findById(profileId).orElse(null) : null;
        ReceptionistEntity rec = user.getRole() == Role.RECEPTIONIST ? receptionistRepository.findById(profileId).orElse(null) : null;

        return new AuthUserDto(
            profileId,
            user.getName(),
            user.getEmail(),
            user.getPhone(),
            user.getRole(),
            pat != null ? pat.getPatientCode() : null,
            rec != null ? rec.getEmployeeId() : null,
            pat != null ? pat.getGender() : null,
            pat != null ? pat.getDob() : null,
            doc != null ? doc.getDepartmentName() : null,
            doc != null ? doc.getSpecialization() : null,
            doc != null ? doc.getConsultationHours() : null,
            rec != null ? rec.getDesk() : null,
            rec != null ? rec.getShift() : null
        );
    }
}
