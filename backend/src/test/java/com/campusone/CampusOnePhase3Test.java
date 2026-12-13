package com.campusone;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class CampusOnePhase3Test {

    @Autowired
    private MockMvc mockMvc;

    private final ObjectMapper mapper = new ObjectMapper();

    private String login(String username, String password) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("username", username, "password", password))))
                .andExpect(status().isOk())
                .andReturn();
        return mapper.readTree(res.getResponse().getContentAsString()).get("token").asText();
    }

    @Test
    void testExperimentListingAndDetail() throws Exception {
        String studentToken = login("student1", "student123");

        mockMvc.perform(get("/api/javalab/experiments")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.courseCode").value("1BAIL306"))
                .andExpect(jsonPath("$.totalExperiments").value(12))
                .andExpect(jsonPath("$.experiments.length()").value(12));

        mockMvc.perform(get("/api/javalab/experiments/7")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.number").value(7));

        mockMvc.perform(get("/api/javalab/experiments/99")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isBadRequest());
    }

    @Test
    void testCompletionTrackingAndStudentIsolation() throws Exception {
        String s1Token = login("student1", "student123");
        String s2Token = login("student2", "student123");

        // Student 1 marks Exp 1 completed
        mockMvc.perform(post("/api/javalab/experiments/1/toggle")
                        .header("Authorization", "Bearer " + s1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.completed").value(true))
                .andExpect(jsonPath("$.completedExperiments").value(1));

        // Student 2's progress must remain 0 (isolated)
        mockMvc.perform(get("/api/javalab/experiments")
                        .header("Authorization", "Bearer " + s2Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.completedExperiments").value(0));

        // Toggle Exp 1 back to pending for clean state
        mockMvc.perform(post("/api/javalab/experiments/1/toggle")
                        .header("Authorization", "Bearer " + s1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.completed").value(false));
    }

    @Test
    void testLabAuthorizationAndLiveStreamsErpDemo() throws Exception {
        String studentToken = login("student1", "student123");
        String facultyToken = login("faculty1", "faculty123");

        // Student cannot view aggregate progress
        mockMvc.perform(get("/api/javalab/progress/aggregate")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());

        // Faculty cannot toggle completion as a student
        mockMvc.perform(post("/api/javalab/experiments/1/toggle")
                        .header("Authorization", "Bearer " + facultyToken))
                .andExpect(status().isForbidden());

        // Faculty can view aggregate progress
        mockMvc.perform(get("/api/javalab/progress/aggregate")
                        .header("Authorization", "Bearer " + facultyToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalStudents").isNumber());

        // Live Streams ERP demo returns analytics from H2 marks
        mockMvc.perform(get("/api/javalab/streams-erp-demo")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalRecords").isNumber())
                .andExpect(jsonPath("$.averageMarks").isNumber());
    }
}
