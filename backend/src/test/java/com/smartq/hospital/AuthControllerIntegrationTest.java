package com.smartq.hospital;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.smartq.hospital.service.DataSeederService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthControllerIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private DataSeederService dataSeederService;

    @BeforeEach
    void setup() {
        dataSeederService.resetDemoData();
    }

    @Test
    void loginSuccessForAllFourDemoRoles() throws Exception {
        String[][] cases = {
            {"patient@hospital.com", "PATIENT"},
            {"reception@hospital.com", "RECEPTIONIST"},
            {"doctor@hospital.com", "DOCTOR"},
            {"admin@hospital.com", "ADMIN"}
        };

        for (String[] c : cases) {
            String body = String.format("{\"email\":\"%s\",\"password\":\"Demo@123\"}", c[0]);
            mockMvc.perform(post("/api/auth/login")
                    .contentType(MediaType.APPLICATION_JSON)
                    .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.role").value(c[1]));
        }
    }

    @Test
    void loginFailsWithWrongPasswordReturns401() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"patient@hospital.com\",\"password\":\"WrongPass1\"}"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.message").value("Invalid email or password."));
    }

    @Test
    void registerNewPatientCreatesAccountAndRejectsDuplicateEmail() throws Exception {
        String payload = """
            {
              "name": "Meenakshi Sundaram",
              "email": "meenakshi.test@example.com",
              "phone": "+91 98765 00011",
              "gender": "Female",
              "dob": "1996-05-10",
              "password": "Password@123"
            }
            """;

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andExpect(jsonPath("$.user.role").value("PATIENT"))
            .andExpect(jsonPath("$.user.email").value("meenakshi.test@example.com"));

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(payload))
            .andExpect(status().isConflict());
    }

    @Test
    void unauthenticatedBootstrapRequestReturns403() throws Exception {
        mockMvc.perform(get("/api/hospital/bootstrap"))
            .andExpect(status().isForbidden());
    }
}
