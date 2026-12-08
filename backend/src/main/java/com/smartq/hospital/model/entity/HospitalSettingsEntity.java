package com.smartq.hospital.model.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "hospital_settings")
public class HospitalSettingsEntity {

    @Id
    private Long id = 1L;

    @Column(nullable = false, length = 180)
    private String hospitalName;

    @Column(length = 40)
    private String hospitalCode;

    @Column(length = 300)
    private String address;

    @Column(length = 40)
    private String phone;

    @Column(length = 120)
    private String email;

    private int defaultConsultationMinutes = 10;
    private boolean enableQueueAlerts = true;
    private boolean enableAppointmentReminders = true;
    private boolean allowWalkInTokens = true;
    private int maxTokensPerDoctor = 60;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getHospitalName() { return hospitalName; }
    public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }

    public String getHospitalCode() { return hospitalCode; }
    public void setHospitalCode(String hospitalCode) { this.hospitalCode = hospitalCode; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public int getDefaultConsultationMinutes() { return defaultConsultationMinutes; }
    public void setDefaultConsultationMinutes(int defaultConsultationMinutes) {
        this.defaultConsultationMinutes = defaultConsultationMinutes;
    }

    public boolean isEnableQueueAlerts() { return enableQueueAlerts; }
    public void setEnableQueueAlerts(boolean enableQueueAlerts) {
        this.enableQueueAlerts = enableQueueAlerts;
    }

    public boolean isEnableAppointmentReminders() { return enableAppointmentReminders; }
    public void setEnableAppointmentReminders(boolean enableAppointmentReminders) {
        this.enableAppointmentReminders = enableAppointmentReminders;
    }

    public boolean isAllowWalkInTokens() { return allowWalkInTokens; }
    public void setAllowWalkInTokens(boolean allowWalkInTokens) {
        this.allowWalkInTokens = allowWalkInTokens;
    }

    public int getMaxTokensPerDoctor() { return maxTokensPerDoctor; }
    public void setMaxTokensPerDoctor(int maxTokensPerDoctor) {
        this.maxTokensPerDoctor = maxTokensPerDoctor;
    }
}
