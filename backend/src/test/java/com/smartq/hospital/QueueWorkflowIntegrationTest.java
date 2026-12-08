package com.smartq.hospital;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartq.hospital.service.DataSeederService;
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
class QueueWorkflowIntegrationTest {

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
    void patientGeneratesSequentialTokenAndRejectsDuplicateSameDay() throws Exception {
        String patientToken = loginAndGetToken("patient@hospital.com");

        // Cardiology Dr. Priya Sharma (doc-3) already has CD-101..CD-103 -> next should be CD-104
        mockMvc.perform(post("/api/tokens")
                .header("Authorization", "Bearer " + patientToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"doctorId\":\"doc-3\",\"visitType\":\"Online\"}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.tokenNumber").value("CD-104"))
            .andExpect(jsonPath("$.status").value("WAITING"))
            .andExpect(jsonPath("$.isPriority").value(false));

        // Duplicate active token for same patient + doctor on same day should be rejected (409)
        mockMvc.perform(post("/api/tokens")
                .header("Authorization", "Bearer " + patientToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"doctorId\":\"doc-3\",\"visitType\":\"Online\"}"))
            .andExpect(status().isConflict());
    }

    @Test
    void priorityAssignmentAllowedForReceptionistForbiddenForPatient() throws Exception {
        String patientToken = loginAndGetToken("patient@hospital.com");
        String receptionToken = loginAndGetToken("reception@hospital.com");

        // Patient tries to assign priority to tok-6 (GM-104) -> 403 Forbidden
        mockMvc.perform(patch("/api/tokens/tok-6/priority")
                .header("Authorization", "Bearer " + patientToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"isPriority\":true,\"priorityReason\":\"Test\"}"))
            .andExpect(status().isForbidden());

        // Receptionist assigns priority -> 200 OK
        mockMvc.perform(patch("/api/tokens/tok-6/priority")
                .header("Authorization", "Bearer " + receptionToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"isPriority\":true,\"priorityReason\":\"Senior Citizen Assistance\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.isPriority").value(true))
            .andExpect(jsonPath("$.priorityReason").value("Senior Citizen Assistance"));
    }

    @Test
    void doctorCannotCallNextWhileConsultationActiveAndFullTransitionWorks() throws Exception {
        String doctorToken = loginAndGetToken("doctor@hospital.com");

        // GM-101 (tok-3) is IN_CONSULTATION -> calling next must fail with 409 Conflict
        mockMvc.perform(post("/api/tokens/doctor/doc-1/call-next")
                .header("Authorization", "Bearer " + doctorToken))
            .andExpect(status().isConflict());

        // Complete GM-101 (tok-3)
        mockMvc.perform(patch("/api/tokens/tok-3/complete")
                .header("Authorization", "Bearer " + doctorToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("COMPLETED"));

        // Now Call Next -> should call GM-102 (tok-4)
        mockMvc.perform(post("/api/tokens/doctor/doc-1/call-next")
                .header("Authorization", "Bearer " + doctorToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.tokenNumber").value("GM-102"))
            .andExpect(jsonPath("$.status").value("CALLED"));

        // Start consultation on GM-102 (tok-4) -> IN_CONSULTATION
        mockMvc.perform(patch("/api/tokens/tok-4/start")
                .header("Authorization", "Bearer " + doctorToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("IN_CONSULTATION"));
    }

    @Test
    void patientCannotCancelAnotherPatientsTokenReturns403() throws Exception {
        String patientToken = loginAndGetToken("patient@hospital.com");

        // tok-4 belongs to pat-3 (Rohan Malhotra), not pat-1 (Arun Verma)
        mockMvc.perform(patch("/api/tokens/tok-4/status")
                .header("Authorization", "Bearer " + patientToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"CANCELLED\"}"))
            .andExpect(status().isForbidden());
    }

    @Test
    void doctorPauseQueueBlocksNewTokenUntilResumed() throws Exception {
        String doctorToken = loginAndGetToken("doctor@hospital.com");
        String receptionToken = loginAndGetToken("reception@hospital.com");

        // Pause doc-1 queue
        mockMvc.perform(patch("/api/tokens/doctor/doc-1/pause-toggle")
                .header("Authorization", "Bearer " + doctorToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.isQueuePaused").value(true));

        // Receptionist tries to issue walk-in token for pat-10 -> 400 Bad Request
        mockMvc.perform(post("/api/tokens")
                .header("Authorization", "Bearer " + receptionToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"patientId\":\"pat-10\",\"doctorId\":\"doc-1\",\"visitType\":\"Walk-in\"}"))
            .andExpect(status().isBadRequest());

        // Resume doc-1 queue
        mockMvc.perform(patch("/api/tokens/doctor/doc-1/pause-toggle")
                .header("Authorization", "Bearer " + doctorToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.isQueuePaused").value(false));

        // Now token generation succeeds -> GM-105
        mockMvc.perform(post("/api/tokens")
                .header("Authorization", "Bearer " + receptionToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"patientId\":\"pat-10\",\"doctorId\":\"doc-1\",\"visitType\":\"Walk-in\"}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.tokenNumber").value("GM-105"));
    }
}
