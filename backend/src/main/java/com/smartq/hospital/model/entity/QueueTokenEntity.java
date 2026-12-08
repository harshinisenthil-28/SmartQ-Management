package com.smartq.hospital.model.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.smartq.hospital.model.enums.TokenStatus;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(
    name = "queue_tokens",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_doc_date_token", columnNames = {"doctor_id", "session_date", "token_number"})
    }
)
public class QueueTokenEntity {

    @Id
    @Column(length = 64)
    private String id;

    @Column(name = "token_number", nullable = false, length = 24)
    private String tokenNumber;

    @Column(nullable = false, length = 64)
    private String patientId;

    @Column(nullable = false, length = 120)
    private String patientName;

    @Column(name = "doctor_id", nullable = false, length = 64)
    private String doctorId;

    @Column(nullable = false, length = 120)
    private String doctorName;

    @Column(nullable = false, length = 64)
    private String departmentId;

    @Column(nullable = false, length = 120)
    private String departmentName;

    @Column(name = "session_date", nullable = false, length = 20)
    private String sessionDate;

    @Column(length = 40)
    private String visitType = "Online";

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private TokenStatus status = TokenStatus.WAITING;

    @Column(nullable = false)
    private boolean priority = false;

    @Column(length = 240)
    private String priorityReason = "";

    @Column(nullable = false)
    private int sequenceOrder;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    private Instant calledAt;
    private Instant consultationStartTime;
    private Instant consultationEndTime;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTokenNumber() { return tokenNumber; }
    public void setTokenNumber(String tokenNumber) { this.tokenNumber = tokenNumber; }

    public String getPatientId() { return patientId; }
    public void setPatientId(String patientId) { this.patientId = patientId; }

    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }

    public String getDoctorId() { return doctorId; }
    public void setDoctorId(String doctorId) { this.doctorId = doctorId; }

    public String getDoctorName() { return doctorName; }
    public void setDoctorName(String doctorName) { this.doctorName = doctorName; }

    public String getDepartmentId() { return departmentId; }
    public void setDepartmentId(String departmentId) { this.departmentId = departmentId; }

    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }

    public String getSessionDate() { return sessionDate; }
    public void setSessionDate(String sessionDate) { this.sessionDate = sessionDate; }

    public String getVisitType() { return visitType; }
    public void setVisitType(String visitType) { this.visitType = visitType; }

    public TokenStatus getStatus() { return status; }
    public void setStatus(TokenStatus status) { this.status = status; }

    @JsonProperty("isPriority")
    public boolean isPriority() { return priority; }
    @JsonProperty("isPriority")
    public void setPriority(boolean priority) { this.priority = priority; }

    public String getPriorityReason() { return priorityReason; }
    public void setPriorityReason(String priorityReason) { this.priorityReason = priorityReason; }

    public int getSequenceOrder() { return sequenceOrder; }
    public void setSequenceOrder(int sequenceOrder) { this.sequenceOrder = sequenceOrder; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getCalledAt() { return calledAt; }
    public void setCalledAt(Instant calledAt) { this.calledAt = calledAt; }

    public Instant getConsultationStartTime() { return consultationStartTime; }
    public void setConsultationStartTime(Instant consultationStartTime) {
        this.consultationStartTime = consultationStartTime;
    }

    public Instant getConsultationEndTime() { return consultationEndTime; }
    public void setConsultationEndTime(Instant consultationEndTime) {
        this.consultationEndTime = consultationEndTime;
    }
}
