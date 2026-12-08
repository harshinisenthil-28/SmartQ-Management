package com.smartq.hospital.controller;

import com.smartq.hospital.dto.HospitalDtos.*;
import com.smartq.hospital.model.entity.*;
import com.smartq.hospital.security.AuthenticatedUserPrincipal;
import com.smartq.hospital.service.DataSeederService;
import com.smartq.hospital.service.HospitalService;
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
@RequestMapping("/api")
@Tag(name = "Hospital Operations", description = "Departments, Doctors, Receptionists, Patients, Appointments, and Settings")
public class HospitalController {

    private final HospitalService hospitalService;
    private final DataSeederService dataSeederService;

    public HospitalController(HospitalService hospitalService, DataSeederService dataSeederService) {
        this.hospitalService = hospitalService;
        this.dataSeederService = dataSeederService;
    }

    @GetMapping("/public/overview")
    @Operation(summary = "Public hospital overview for landing page")
    public ResponseEntity<Map<String, Object>> publicOverview() {
        return ResponseEntity.ok(Map.of(
            "settings", hospitalService.getSettings(),
            "departments", hospitalService.getDepartments()
        ));
    }

    @GetMapping("/hospital/bootstrap")
    @Operation(summary = "Single-call bootstrap payload for authenticated dashboards")
    public ResponseEntity<BootstrapResponse> bootstrap(
        @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        return ResponseEntity.ok(hospitalService.getBootstrapData(principal));
    }

    // --- Departments ---
    @GetMapping("/departments")
    @Operation(summary = "List all hospital departments")
    public ResponseEntity<List<DepartmentEntity>> listDepartments() {
        return ResponseEntity.ok(hospitalService.getDepartments());
    }

    @PostMapping("/departments")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Create a new department (Admin)")
    public ResponseEntity<DepartmentEntity> createDepartment(@Valid @RequestBody DepartmentRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(hospitalService.createDepartment(req));
    }

    @PutMapping("/departments/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update a department (Admin)")
    public ResponseEntity<DepartmentEntity> updateDepartment(
        @PathVariable String id,
        @Valid @RequestBody DepartmentRequest req
    ) {
        return ResponseEntity.ok(hospitalService.updateDepartment(id, req));
    }

    // --- Doctors ---
    @GetMapping("/doctors")
    @Operation(summary = "List all hospital doctors")
    public ResponseEntity<List<DoctorEntity>> listDoctors() {
        return ResponseEntity.ok(hospitalService.getDoctors());
    }

    @PostMapping("/doctors")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Add a new doctor (Admin)")
    public ResponseEntity<DoctorEntity> createDoctor(@Valid @RequestBody DoctorRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(hospitalService.createDoctor(req));
    }

    @PutMapping("/doctors/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'DOCTOR')")
    @Operation(summary = "Update doctor details or availability")
    public ResponseEntity<DoctorEntity> updateDoctor(
        @PathVariable String id,
        @Valid @RequestBody DoctorRequest req
    ) {
        return ResponseEntity.ok(hospitalService.updateDoctor(id, req));
    }

    // --- Receptionists ---
    @GetMapping("/receptionists")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all receptionists (Admin)")
    public ResponseEntity<List<ReceptionistEntity>> listReceptionists() {
        return ResponseEntity.ok(hospitalService.getReceptionists());
    }

    @PostMapping("/receptionists")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Add a receptionist (Admin)")
    public ResponseEntity<ReceptionistEntity> createReceptionist(@Valid @RequestBody ReceptionistRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(hospitalService.createReceptionist(req));
    }

    @PutMapping("/receptionists/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update a receptionist (Admin)")
    public ResponseEntity<ReceptionistEntity> updateReceptionist(
        @PathVariable String id,
        @Valid @RequestBody ReceptionistRequest req
    ) {
        return ResponseEntity.ok(hospitalService.updateReceptionist(id, req));
    }

    // --- Patients ---
    @GetMapping("/patients")
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'ADMIN', 'DOCTOR')")
    @Operation(summary = "List registered patients")
    public ResponseEntity<List<PatientEntity>> listPatients() {
        return ResponseEntity.ok(hospitalService.getPatients());
    }

    @PostMapping("/patients")
    @PreAuthorize("hasAnyRole('RECEPTIONIST', 'ADMIN')")
    @Operation(summary = "Register a walk-in patient (Receptionist/Admin)")
    public ResponseEntity<PatientEntity> createPatient(@Valid @RequestBody PatientRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(hospitalService.createPatient(req));
    }

    // --- Appointments ---
    @GetMapping("/appointments")
    @Operation(summary = "List appointments")
    public ResponseEntity<List<AppointmentEntity>> listAppointments() {
        return ResponseEntity.ok(hospitalService.getAppointments());
    }

    @PostMapping("/appointments")
    @Operation(summary = "Book a new appointment")
    public ResponseEntity<AppointmentEntity> bookAppointment(
        @Valid @RequestBody AppointmentRequest req,
        @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(hospitalService.bookAppointment(req, principal));
    }

    @PatchMapping("/appointments/{id}/cancel")
    @Operation(summary = "Cancel an appointment")
    public ResponseEntity<AppointmentEntity> cancelAppointment(
        @PathVariable String id,
        @AuthenticationPrincipal AuthenticatedUserPrincipal principal
    ) {
        return ResponseEntity.ok(hospitalService.cancelAppointment(id, principal));
    }

    // --- Settings & Demo Reset ---
    @GetMapping("/settings")
    @Operation(summary = "Get hospital settings")
    public ResponseEntity<HospitalSettingsEntity> getSettings() {
        return ResponseEntity.ok(hospitalService.getSettings());
    }

    @PutMapping("/settings")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Update hospital settings (Admin)")
    public ResponseEntity<HospitalSettingsEntity> updateSettings(@Valid @RequestBody SettingsRequest req) {
        return ResponseEntity.ok(hospitalService.updateSettings(req));
    }

    @PostMapping("/admin/reset-demo")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Reset MySQL database to initial Indian hospital demo data (Admin)")
    public ResponseEntity<Map<String, String>> resetDemoData() {
        dataSeederService.resetDemoData();
        return ResponseEntity.ok(Map.of("message", "Demo hospital data restored successfully."));
    }
}
