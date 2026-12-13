package com.campusone;

import com.campusone.security.JwtService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class CampusOnePhase4Test {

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
    void testUnauthenticatedBadPasswordAndExpiredTokenReturn401() throws Exception {
        // Missing token -> 401
        mockMvc.perform(get("/api/students"))
                .andExpect(status().isUnauthorized());

        // Wrong password -> 401
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("username", "student1", "password", "wrongpass"))))
                .andExpect(status().isUnauthorized());

        // Expired token -> 401
        JwtService expiredJwtService = new JwtService(
                "CampusOne2026SecureJWTSecretKeyForCollegeERPJavaLabSystem256Bit", -1000L);
        String expiredToken = expiredJwtService.generateToken("student1", "STUDENT", "Aarav Sharma");
        mockMvc.perform(get("/api/dashboard/student")
                        .header("Authorization", "Bearer " + expiredToken))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void testJwtLogoutRevocation() throws Exception {
        String token = login("student1", "student123");

        mockMvc.perform(get("/api/dashboard/student")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        // Logout revokes the token
        mockMvc.perform(post("/api/auth/logout")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        // Revoked token must be rejected with 401
        mockMvc.perform(get("/api/dashboard/student")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void testFacultySubjectOwnershipEnforcement() throws Exception {
        String faculty1Token = login("faculty1", "faculty123");
        String faculty2Token = login("faculty2", "faculty123");

        // Find 1BAIL306 (owned by faculty1, NOT faculty2)
        MvcResult subjRes = mockMvc.perform(get("/api/subjects")
                        .header("Authorization", "Bearer " + faculty1Token))
                .andReturn();
        JsonNode subjects = mapper.readTree(subjRes.getResponse().getContentAsString());
        long javaLabId = -1;
        for (JsonNode s : subjects) {
            if ("1BAIL306".equals(s.get("code").asText())) {
                javaLabId = s.get("id").asLong();
                break;
            }
        }

        // faculty2 cannot access attendance session or marks for faculty1's subject
        mockMvc.perform(get("/api/attendance/session")
                        .param("subjectId", String.valueOf(javaLabId))
                        .param("semester", "3")
                        .param("section", "A")
                        .param("date", LocalDate.now().toString())
                        .header("Authorization", "Bearer " + faculty2Token))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/marks/subject")
                        .param("subjectId", String.valueOf(javaLabId))
                        .param("semester", "3")
                        .param("section", "A")
                        .header("Authorization", "Bearer " + faculty2Token))
                .andExpect(status().isForbidden());
    }

    @Test
    void testAssignmentFileUploadDownloadEvaluationAndIsolation() throws Exception {
        String facultyToken = login("faculty1", "faculty123");
        String student1Token = login("student1", "student123");
        String student2Token = login("student2", "student123");

        MvcResult subjRes = mockMvc.perform(get("/api/subjects")
                        .header("Authorization", "Bearer " + facultyToken))
                .andReturn();
        long subjId = mapper.readTree(subjRes.getResponse().getContentAsString()).get(0).get("id").asLong();

        // Faculty creates assignment
        MvcResult created = mockMvc.perform(post("/api/assignments")
                        .header("Authorization", "Bearer " + facultyToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "title", "Phase 4 File Upload Test",
                                "description", "Upload .java file",
                                "subjectId", subjId,
                                "dueDate", LocalDate.now().plusDays(3).toString(),
                                "semester", 3,
                                "section", "A",
                                "maxMarks", 25
                        ))))
                .andExpect(status().isOk())
                .andReturn();
        long assignmentId = mapper.readTree(created.getResponse().getContentAsString()).get("id").asLong();

        // Student1 uploads .java file
        MockMultipartFile javaFile = new MockMultipartFile(
                "file", "Solution.java", "text/plain",
                "public class Solution { public static void main(String[] a) {} }".getBytes(StandardCharsets.UTF_8)
        );
        MvcResult subRes = mockMvc.perform(multipart("/api/assignments/" + assignmentId + "/submit")
                        .file(javaFile)
                        .param("submissionText", "Attached Solution.java")
                        .header("Authorization", "Bearer " + student1Token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fileName").value("Solution.java"))
                .andReturn();
        long submissionId = mapper.readTree(subRes.getResponse().getContentAsString()).get("id").asLong();

        // Student2 cannot download Student1's submission file
        mockMvc.perform(get("/api/assignments/submissions/" + submissionId + "/file")
                        .header("Authorization", "Bearer " + student2Token))
                .andExpect(status().isForbidden());

        // Faculty downloads Student1's file and evaluates submission
        mockMvc.perform(get("/api/assignments/submissions/" + submissionId + "/file")
                        .header("Authorization", "Bearer " + facultyToken))
                .andExpect(status().isOk())
                .andExpect(header().string("Content-Disposition", "attachment; filename=\"Solution.java\""));

        mockMvc.perform(post("/api/assignments/submissions/" + submissionId + "/evaluate")
                        .header("Authorization", "Bearer " + facultyToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("marksObtained", 23, "feedback", "Clean Java code"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("EVALUATED"));

        // Cleanup
        mockMvc.perform(delete("/api/assignments/" + assignmentId)
                        .header("Authorization", "Bearer " + facultyToken))
                .andExpect(status().isOk());
    }
}
