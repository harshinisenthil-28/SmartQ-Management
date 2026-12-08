package com.smartq.hospital.model.entity;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;

@Entity
@Table(name = "receptionists")
public class ReceptionistEntity {

    @Id
    @Column(length = 64)
    private String id;

    @Column(nullable = false, unique = true, length = 32)
    private String employeeId;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, unique = true, length = 160)
    private String email;

    @Column(length = 30)
    private String phone;

    @Column(length = 120)
    private String desk;

    @Column(length = 120)
    private String shift;

    @Column(nullable = false)
    private boolean active = true;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getEmployeeId() { return employeeId; }
    public void setEmployeeId(String employeeId) { this.employeeId = employeeId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getDesk() { return desk; }
    public void setDesk(String desk) { this.desk = desk; }

    public String getShift() { return shift; }
    public void setShift(String shift) { this.shift = shift; }

    @JsonProperty("isActive")
    public boolean isActive() { return active; }
    @JsonProperty("isActive")
    public void setActive(boolean active) { this.active = active; }
}
