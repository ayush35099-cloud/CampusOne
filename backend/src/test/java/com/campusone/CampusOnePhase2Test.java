package com.campusone;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class CampusOnePhase2Test {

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
    void testStudentCrudAndAuthorization() throws Exception {
        String adminToken = login("admin", "admin123");
        String studentToken = login("student1", "student123");

        // Student cannot create or list all students
        mockMvc.perform(post("/api/students")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isForbidden());

        // Get department ID
        MvcResult deptRes = mockMvc.perform(get("/api/departments")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andReturn();
        long deptId = mapper.readTree(deptRes.getResponse().getContentAsString()).get(0).get("id").asLong();

        String uniqueSuffix = String.valueOf(System.currentTimeMillis() % 100000);
        Map<String, Object> createPayload = Map.of(
                "username", "teststu_" + uniqueSuffix,
                "password", "pass1234",
                "fullName", "Phase2 Test Student",
                "email", "teststu_" + uniqueSuffix + "@campusone.edu",
                "usn", "1BG25CS9" + uniqueSuffix,
                "phone", "9999999999",
                "departmentId", deptId,
                "semester", 3,
                "section", "A",
                "academicYear", "2025-26"
        );

        MvcResult created = mockMvc.perform(post("/api/students")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(createPayload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Phase2 Test Student"))
                .andReturn();
        long studentId = mapper.readTree(created.getResponse().getContentAsString()).get("id").asLong();

        // Update student
        Map<String, Object> updatePayload = Map.of(
                "fullName", "Phase2 Updated Student",
                "email", "teststu_" + uniqueSuffix + "@campusone.edu",
                "usn", "1BG25CS9" + uniqueSuffix,
                "phone", "8888888888",
                "departmentId", deptId,
                "semester", 3,
                "section", "B",
                "academicYear", "2025-26"
        );
        mockMvc.perform(put("/api/students/" + studentId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(updatePayload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.section").value("B"));

        // Delete student
        mockMvc.perform(delete("/api/students/" + studentId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.deleted").value(true));
    }

    @Test
    void testFacultyCrud() throws Exception {
        String adminToken = login("admin", "admin123");
        MvcResult deptRes = mockMvc.perform(get("/api/departments")
                        .header("Authorization", "Bearer " + adminToken))
                .andReturn();
        long deptId = mapper.readTree(deptRes.getResponse().getContentAsString()).get(0).get("id").asLong();

        String suffix = String.valueOf(System.currentTimeMillis() % 100000);
        Map<String, Object> payload = Map.of(
                "username", "testfac_" + suffix,
                "password", "pass1234",
                "fullName", "Prof. Phase2 Test",
                "email", "testfac_" + suffix + "@campusone.edu",
                "facultyCode", "FAC-T-" + suffix,
                "phone", "9876543210",
                "departmentId", deptId,
                "designation", "Assistant Professor",
                "subjectIds", List.of()
        );

        MvcResult created = mockMvc.perform(post("/api/faculty")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(payload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Prof. Phase2 Test"))
                .andReturn();
        long facId = mapper.readTree(created.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(delete("/api/faculty/" + facId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    @Test
    void testAttendanceSaveEditAndStudentCalculation() throws Exception {
        String facultyToken = login("faculty1", "faculty123");
        String studentToken = login("student1", "student123");

        // Find faculty1's assigned subject
        MvcResult subjRes = mockMvc.perform(get("/api/subjects")
                        .header("Authorization", "Bearer " + facultyToken))
                .andReturn();
        JsonNode subjects = mapper.readTree(subjRes.getResponse().getContentAsString());
        long javaLabId = subjects.get(0).get("id").asLong();

        String date = LocalDate.now().toString();
        MvcResult sessionRes = mockMvc.perform(get("/api/attendance/session")
                        .param("subjectId", String.valueOf(javaLabId))
                        .param("semester", "3")
                        .param("section", "A")
                        .param("date", date)
                        .header("Authorization", "Bearer " + facultyToken))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode rows = mapper.readTree(sessionRes.getResponse().getContentAsString());
        long firstStudentId = rows.get(0).get("studentId").asLong();

        // Save attendance
        mockMvc.perform(post("/api/attendance/session")
                        .header("Authorization", "Bearer " + facultyToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "subjectId", javaLabId,
                                "date", date,
                                "entries", List.of(Map.of("studentId", firstStudentId, "status", "PRESENT"))
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.saved").value(1));

        // Edit previously saved attendance
        mockMvc.perform(post("/api/attendance/session")
                        .header("Authorization", "Bearer " + facultyToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "subjectId", javaLabId,
                                "date", date,
                                "entries", List.of(Map.of("studentId", firstStudentId, "status", "ABSENT"))
                        ))))
                .andExpect(status().isOk());

        // Student views calculated attendance
        mockMvc.perform(get("/api/attendance/student")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.overallPercentage").isNumber())
                .andExpect(jsonPath("$.subjectSummary").isArray());
    }

    @Test
    void testMarksValidationAndRetrieval() throws Exception {
        String facultyToken = login("faculty1", "faculty123");
        String studentToken = login("student1", "student123");

        MvcResult subjRes = mockMvc.perform(get("/api/subjects")
                        .header("Authorization", "Bearer " + facultyToken))
                .andReturn();
        long subjId = mapper.readTree(subjRes.getResponse().getContentAsString()).get(0).get("id").asLong();

        MvcResult marksRes = mockMvc.perform(get("/api/marks/subject")
                        .param("subjectId", String.valueOf(subjId))
                        .param("semester", "3")
                        .param("section", "A")
                        .header("Authorization", "Bearer " + facultyToken))
                .andExpect(status().isOk())
                .andReturn();
        long studentId = mapper.readTree(marksRes.getResponse().getContentAsString()).get(0).get("studentId").asLong();

        // Invalid IA marks (> 30) must be rejected with 400
        mockMvc.perform(post("/api/marks")
                        .header("Authorization", "Bearer " + facultyToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "subjectId", subjId,
                                "entries", List.of(Map.of(
                                        "studentId", studentId,
                                        "ia1", 35,
                                        "ia2", 25,
                                        "ia3", 25,
                                        "assignmentMarks", 20,
                                        "practicalMarks", 20
                                ))
                        ))))
                .andExpect(status().isBadRequest());

        // Student retrieves their own marks
        mockMvc.perform(get("/api/marks/student")
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.subjects").isArray())
                .andExpect(jsonPath("$.overallPercentage").isNumber());
    }

    @Test
    void testTimetableConflictDetection() throws Exception {
        String adminToken = login("admin", "admin123");

        MvcResult subjRes = mockMvc.perform(get("/api/subjects").header("Authorization", "Bearer " + adminToken)).andReturn();
        long subjId = mapper.readTree(subjRes.getResponse().getContentAsString()).get(0).get("id").asLong();

        MvcResult facRes = mockMvc.perform(get("/api/faculty").header("Authorization", "Bearer " + adminToken)).andReturn();
        long facId = mapper.readTree(facRes.getResponse().getContentAsString()).get(0).get("id").asLong();

        // Seeded data has MONDAY 09:00-11:00 in Lab-204 for faculty1 & Sem 3 Sec A
        mockMvc.perform(post("/api/timetable")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "subjectId", subjId,
                                "facultyId", facId,
                                "semester", 3,
                                "section", "A",
                                "dayOfWeek", "MONDAY",
                                "startTime", "09:30",
                                "endTime", "10:30",
                                "classroom", "Lab-204"
                        ))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void testAssignmentCreationSubmissionAndAnnouncement() throws Exception {
        String facultyToken = login("faculty1", "faculty123");
        String studentToken = login("student1", "student123");

        MvcResult subjRes = mockMvc.perform(get("/api/subjects").header("Authorization", "Bearer " + facultyToken)).andReturn();
        long subjId = mapper.readTree(subjRes.getResponse().getContentAsString()).get(0).get("id").asLong();

        // Create assignment
        MvcResult created = mockMvc.perform(post("/api/assignments")
                        .header("Authorization", "Bearer " + facultyToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "title", "Phase 2 JUnit Assignment",
                                "description", "Submit solution",
                                "subjectId", subjId,
                                "dueDate", LocalDate.now().plusDays(5).toString(),
                                "semester", 3,
                                "section", "A",
                                "maxMarks", 25
                        ))))
                .andExpect(status().isOk())
                .andReturn();
        long assignmentId = mapper.readTree(created.getResponse().getContentAsString()).get("id").asLong();

        // Student submits text
        mockMvc.perform(post("/api/assignments/" + assignmentId + "/submit")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("submissionText", "My Java Lab solution"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SUBMITTED"));

        // Cleanup assignment
        mockMvc.perform(delete("/api/assignments/" + assignmentId)
                        .header("Authorization", "Bearer " + facultyToken))
                .andExpect(status().isOk());

        // Announcement creation & ownership check
        MvcResult annRes = mockMvc.perform(post("/api/announcements")
                        .header("Authorization", "Bearer " + facultyToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of(
                                "title", "Phase 2 Test Notice",
                                "content", "Notice body",
                                "category", "ACADEMIC",
                                "important", false
                        ))))
                .andExpect(status().isOk())
                .andReturn();
        long annId = mapper.readTree(annRes.getResponse().getContentAsString()).get("id").asLong();

        // Student cannot delete announcement
        mockMvc.perform(delete("/api/announcements/" + annId)
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());

        // Author faculty can delete
        mockMvc.perform(delete("/api/announcements/" + annId)
                        .header("Authorization", "Bearer " + facultyToken))
                .andExpect(status().isOk());
    }
}
