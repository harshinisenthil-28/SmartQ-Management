package com.smartq.hospital.dto;

import com.smartq.hospital.model.entity.*;
import com.smartq.hospital.model.enums.DoctorAvailability;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.util.List;
import java.util.Map;

public class HospitalDtos {

    public record DepartmentRequest(
        @NotBlank(message = "Department code is required") String code,
        @NotBlank(message = "Department name is required") String name,
        @NotBlank(message = "Description is required") String description,
        String iconName,
        Boolean isActive
    ) {}

    public record DoctorRequest(
        @NotBlank(message = "Doctor name is required") String name,
        @NotBlank(message = "Email is required") @Email(message = "Valid email is required") String email,
        @NotBlank(message = "Phone is required") String phone,
        @NotBlank(message = "Specialization is required") String specialization,
        String experience,
        @NotBlank(message = "Department is required") String departmentId,
        @NotBlank(message = "Consultation hours are required") String consultationHours,
        DoctorAvailability availabilityStatus,
        String roomNumber,
        Boolean isActive
    ) {}

    public record ReceptionistRequest(
        @NotBlank(message = "Name is required") String name,
        @NotBlank(message = "Email is required") @Email(message = "Valid email is required") String email,
        @NotBlank(message = "Phone is required") String phone,
        @NotBlank(message = "Desk is required") String desk,
        String shift,
        Boolean isActive
    ) {}

    public record PatientRequest(
        @NotBlank(message = "Full name is required") String name,
        @NotBlank(message = "Email is required") @Email(message = "Valid email is required") String email,
        @NotBlank(message = "Phone is required") String phone,
        @NotBlank(message = "Gender is required") String gender,
        @NotBlank(message = "Date of birth is required") String dob
    ) {}

    public record AppointmentRequest(
        String patientId,
        @NotBlank(message = "Doctor is required") String doctorId,
        @NotBlank(message = "Department is required") String departmentId,
        @NotBlank(message = "Date is required") String date,
        @NotBlank(message = "Time slot is required") String timeSlot,
        String reason
    ) {}

    public record GenerateTokenRequest(
        String patientId,
        @NotBlank(message = "Doctor is required") String doctorId,
        String visitType,
        Boolean isPriority,
        String priorityReason,
        String appointmentId
    ) {}

    public record PriorityRequest(
        boolean isPriority,
        String priorityReason
    ) {}

    public record SettingsRequest(
        @NotBlank(message = "Hospital name is required") String hospitalName,
        String hospitalCode,
        String address,
        String phone,
        String email,
        Integer defaultConsultationMinutes,
        Boolean enableQueueAlerts,
        Boolean enableAppointmentReminders,
        Boolean allowWalkInTokens,
        Integer maxTokensPerDoctor
    ) {}

    public record BootstrapResponse(
        List<DepartmentEntity> departments,
        List<DoctorEntity> doctors,
        List<ReceptionistEntity> receptionists,
        List<PatientEntity> patients,
        List<AppointmentEntity> appointments,
        List<QueueTokenEntity> tokens,
        List<NotificationEntity> notifications,
        List<String> pausedDoctorIds,
        HospitalSettingsEntity settings,
        Map<String, Object> historicalAnalytics
    ) {}
}
