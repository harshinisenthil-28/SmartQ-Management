package com.smartq.hospital.model.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty;
import com.smartq.hospital.model.enums.DoctorAvailability;
import jakarta.persistence.*;
import java.util.Arrays;
import java.util.List;

@Entity
@Table(name = "doctors")
public class DoctorEntity {

    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, unique = true, length = 160)
    private String email;

    @Column(length = 30)
    private String phone;

    @Column(length = 160)
    private String specialization;

    @Column(length = 80)
    private String experience = "5+ Years Experience";

    @Column(nullable = false, length = 64)
    private String departmentId;

    @Column(nullable = false, length = 120)
    private String departmentName;

    @Column(length = 100)
    private String consultationHours;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private DoctorAvailability availabilityStatus = DoctorAvailability.AVAILABLE;

    @JsonIgnore
    @Column(length = 120)
    private String workingDaysCsv = "Mon,Tue,Wed,Thu,Fri,Sat";

    @Column(length = 80)
    private String breakTime = "01:30 PM – 02:00 PM";

    @Column(length = 40)
    private String roomNumber = "OPD-101";

    @Column(nullable = false)
    private boolean queuePaused = false;

    @Column(nullable = false)
    private boolean active = true;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getSpecialization() { return specialization; }
    public void setSpecialization(String specialization) { this.specialization = specialization; }

    public String getExperience() { return experience; }
    public void setExperience(String experience) { this.experience = experience; }

    public String getDepartmentId() { return departmentId; }
    public void setDepartmentId(String departmentId) { this.departmentId = departmentId; }

    public String getDepartmentName() { return departmentName; }
    public void setDepartmentName(String departmentName) { this.departmentName = departmentName; }

    public String getConsultationHours() { return consultationHours; }
    public void setConsultationHours(String consultationHours) { this.consultationHours = consultationHours; }

    public DoctorAvailability getAvailabilityStatus() { return availabilityStatus; }
    public void setAvailabilityStatus(DoctorAvailability availabilityStatus) {
        this.availabilityStatus = availabilityStatus;
    }

    public String getWorkingDaysCsv() { return workingDaysCsv; }
    public void setWorkingDaysCsv(String workingDaysCsv) { this.workingDaysCsv = workingDaysCsv; }

    @Transient
    public List<String> getWorkingDays() {
        if (workingDaysCsv == null || workingDaysCsv.isBlank()) {
            return List.of("Mon", "Tue", "Wed", "Thu", "Fri", "Sat");
        }
        return Arrays.stream(workingDaysCsv.split(",")).map(String::trim).toList();
    }

    public String getBreakTime() { return breakTime; }
    public void setBreakTime(String breakTime) { this.breakTime = breakTime; }

    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }

    @JsonProperty("isQueuePaused")
    public boolean isQueuePaused() { return queuePaused; }
    @JsonProperty("isQueuePaused")
    public void setQueuePaused(boolean queuePaused) { this.queuePaused = queuePaused; }

    @JsonProperty("isActive")
    public boolean isActive() { return active; }
    @JsonProperty("isActive")
    public void setActive(boolean active) { this.active = active; }
}
