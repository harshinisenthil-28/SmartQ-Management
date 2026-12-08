package com.smartq.hospital.dto;

import com.smartq.hospital.model.enums.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

    public record LoginRequest(
        @NotBlank(message = "Email is required")
        @Email(message = "Valid email is required")
        String email,
        @NotBlank(message = "Password is required")
        String password
    ) {}

    public record RegisterRequest(
        @NotBlank(message = "Full name is required")
        String name,
        @NotBlank(message = "Email is required")
        @Email(message = "Valid email is required")
        String email,
        @NotBlank(message = "Phone number is required")
        String phone,
        @NotBlank(message = "Gender is required")
        String gender,
        @NotBlank(message = "Date of birth is required")
        String dob,
        @NotBlank(message = "Password is required")
        @Size(min = 6, message = "Password must be at least 6 characters")
        String password
    ) {}

    public record ProfileUpdateRequest(
        @NotBlank(message = "Name is required") String name,
        @NotBlank(message = "Email is required") @Email(message = "Valid email is required") String email,
        @NotBlank(message = "Phone is required") String phone,
        String gender,
        String dob,
        String consultationHours,
        String desk
    ) {}

    public record AuthUserDto(
        String id,
        String name,
        String email,
        String phone,
        Role role,
        String patientCode,
        String employeeId,
        String gender,
        String dob,
        String departmentName,
        String specialization,
        String consultationHours,
        String desk,
        String shift
    ) {}

    public record AuthResponse(
        String token,
        AuthUserDto user
    ) {}
}
