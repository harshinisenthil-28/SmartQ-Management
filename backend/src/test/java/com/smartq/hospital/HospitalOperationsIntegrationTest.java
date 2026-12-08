package com.smartq.hospital;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartq.hospital.service.DataSeederService;
import java.time.LocalDate;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class HospitalOperationsIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private DataSeederService dataSeederService;

    @BeforeEach
    void setup() {
        dataSeederService.resetDemoData();
    }

    private String loginAndGetToken(String email) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(String.format("{\"email\":\"%s\",\"password\":\"Demo@123\"}", email)))
            .andExpect(status().isOk())
            .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("token").asText();
    }

    @Test
    void patientBootstrapScopesPatientsAndReceptionistsProperly() throws Exception {
        String patientToken = loginAndGetToken("patient@hospital.com");

        mockMvc.perform(get("/api/hospital/bootstrap")
                .header("Authorization", "Bearer " + patientToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.departments", hasSize(6)))
            .andExpect(jsonPath("$.doctors", hasSize(10)))
            .andExpect(jsonPath("$.patients", hasSize(1)))
            .andExpect(jsonPath("$.patients[0].id").value("pat-1"))
            .andExpect(jsonPath("$.receptionists", hasSize(0)));
    }

    @Test
    void bookAppointmentAndPreventDoubleBookingSameSlot() throws Exception {
        String patientToken = loginAndGetToken("patient@hospital.com");
        String futureDate = LocalDate.now().plusDays(5).toString();

        String payload = String.format("""
            {
              "doctorId": "doc-2",
              "departmentId": "dept-1",
              "date": "%s",
              "timeSlot": "03:00 PM",
              "reason": "Annual health review"
            }
            """, futureDate);

        mockMvc.perform(post("/api/appointments")
                .header("Authorization", "Bearer " + patientToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("CONFIRMED"))
            .andExpect(jsonPath("$.doctorName").value("Dr. Sneha Iyer"));

        // Booking same doctor + date + time slot again must return 409 Conflict
        mockMvc.perform(post("/api/appointments")
                .header("Authorization", "Bearer " + patientToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isConflict());
    }

    @Test
    void adminCanCreateDepartmentAndDoctorAndNonAdminCannotResetDemo() throws Exception {
        String patientToken = loginAndGetToken("patient@hospital.com");
        String adminToken = loginAndGetToken("admin@hospital.com");

        mockMvc.perform(post("/api/admin/reset-demo")
                .header("Authorization", "Bearer " + patientToken))
            .andExpect(status().isForbidden());

        MvcResult deptRes = mockMvc.perform(post("/api/departments")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "code": "NR",
                      "name": "Neurology",
                      "description": "Brain and nervous system care",
                      "iconName": "Activity"
                    }
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.code").value("NR"))
            .andReturn();

        String deptId = objectMapper.readTree(deptRes.getResponse().getContentAsString()).get("id").asText();

        mockMvc.perform(post("/api/doctors")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(String.format("""
                    {
                      "name": "Dr. Raghavendra Rao",
                      "email": "raghavendra@hospital.com",
                      "phone": "+91 98401 99999",
                      "specialization": "DM Neurology",
                      "experience": "11 Years Experience",
                      "departmentId": "%s",
                      "consultationHours": "10:00 AM – 02:00 PM"
                    }
                    """, deptId)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.departmentName").value("Neurology"))
            .andExpect(jsonPath("$.experience").value("11 Years Experience"));
    }
}
