package com.campusone.controller;

import com.campusone.model.*;
import com.campusone.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final UserRepository userRepo;
    private final StudentRepository studentRepo;
    private final FacultyRepository facultyRepo;
    private final DepartmentRepository deptRepo;
    private final SubjectRepository subjectRepo;
    private final AttendanceRepository attendanceRepo;
    private final MarkRepository markRepo;
    private final TimetableRepository timetableRepo;
    private final AssignmentRepository assignmentRepo;
    private final AnnouncementRepository announcementRepo;

    public DashboardController(UserRepository userRepo, StudentRepository studentRepo, FacultyRepository facultyRepo,
                               DepartmentRepository deptRepo, SubjectRepository subjectRepo,
                               AttendanceRepository attendanceRepo, MarkRepository markRepo,
                               TimetableRepository timetableRepo, AssignmentRepository assignmentRepo,
                               AnnouncementRepository announcementRepo) {
        this.userRepo = userRepo;
        this.studentRepo = studentRepo;
        this.facultyRepo = facultyRepo;
        this.deptRepo = deptRepo;
        this.subjectRepo = subjectRepo;
        this.attendanceRepo = attendanceRepo;
        this.markRepo = markRepo;
        this.timetableRepo = timetableRepo;
        this.assignmentRepo = assignmentRepo;
        this.announcementRepo = announcementRepo;
    }

    @GetMapping("/student")
    public ResponseEntity<?> studentDashboard(Authentication auth) {
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        Student student = studentRepo.findByUser(user).orElseThrow();

        List<AttendanceRecord> attendance = attendanceRepo.findByStudentId(student.getId());
        long totalClasses = attendance.size();
        long presentClasses = attendance.stream().filter(a -> "PRESENT".equalsIgnoreCase(a.getStatus())).count();
        double attendancePct = totalClasses == 0 ? 0.0 : Math.round((presentClasses * 1000.0) / totalClasses) / 10.0;

        List<MarkRecord> marks = markRepo.findByStudentId(student.getId());
        double avgMarks = marks.isEmpty() ? 0.0
                : Math.round(marks.stream().mapToDouble(MarkRecord::getTotalMarks).average().orElse(0.0) * 10.0) / 10.0;

        List<Map<String, Object>> performanceChart = marks.stream().map(m -> Map.<String, Object>of(
                "subjectCode", m.getSubject().getCode(),
                "subjectName", m.getSubject().getName(),
                "totalMarks", m.getTotalMarks(),
                "grade", m.getGrade()
        )).toList();

        List<TimetableEntry> classes = timetableRepo.findBySemesterAndSection(student.getSemester(), student.getSection());
        List<Map<String, Object>> upcomingClasses = classes.stream().limit(4).map(t -> Map.<String, Object>of(
                "subjectCode", t.getSubject().getCode(),
                "subjectName", t.getSubject().getName(),
                "facultyName", t.getFaculty().getUser().getFullName(),
                "dayOfWeek", t.getDayOfWeek(),
                "time", t.getStartTime() + " - " + t.getEndTime(),
                "classroom", t.getClassroom()
        )).toList();

        List<Map<String, Object>> upcomingAssignments = assignmentRepo
                .findBySemesterAndSection(student.getSemester(), student.getSection())
                .stream().map(a -> Map.<String, Object>of(
                        "id", a.getId(),
                        "title", a.getTitle(),
                        "subjectCode", a.getSubject().getCode(),
                        "dueDate", a.getDueDate().toString()
                )).toList();

        List<Map<String, Object>> announcements = announcementRepo.findTop5ByOrderByCreatedAtDesc()
                .stream().map(an -> Map.<String, Object>of(
                        "id", an.getId(),
                        "title", an.getTitle(),
                        "content", an.getContent(),
                        "category", an.getCategory(),
                        "important", an.isImportant(),
                        "authorName", an.getAuthorName()
                )).toList();

        return ResponseEntity.ok(Map.of(
                "profile", Map.of(
                        "fullName", user.getFullName(),
                        "usn", student.getUsn(),
                        "department", student.getDepartment().getName(),
                        "departmentCode", student.getDepartment().getCode(),
                        "semester", student.getSemester(),
                        "section", student.getSection(),
                        "academicYear", student.getAcademicYear()
                ),
                "stats", Map.of(
                        "attendancePercentage", attendancePct,
                        "totalSubjects", marks.size(),
                        "averageMarks", avgMarks,
                        "pendingAssignments", upcomingAssignments.size()
                ),
                "performanceChart", performanceChart,
                "upcomingClasses", upcomingClasses,
                "upcomingAssignments", upcomingAssignments,
                "announcements", announcements
        ));
    }

    @GetMapping("/faculty")
    public ResponseEntity<?> facultyDashboard(Authentication auth) {
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        Faculty faculty = facultyRepo.findByUser(user).orElseThrow();

        List<Subject> assignedSubjects = subjectRepo.findByFacultyId(faculty.getId());
        List<Student> deptStudents = studentRepo.findByDepartmentId(faculty.getDepartment().getId());

        // Identify students with < 75% attendance across all records
        List<Map<String, Object>> lowAttendanceStudents = new ArrayList<>();
        for (Student st : deptStudents) {
            List<AttendanceRecord> recs = attendanceRepo.findByStudentId(st.getId());
            if (!recs.isEmpty()) {
                long present = recs.stream().filter(r -> "PRESENT".equalsIgnoreCase(r.getStatus())).count();
                double pct = Math.round((present * 1000.0) / recs.size()) / 10.0;
                if (pct < 75.0) {
                    lowAttendanceStudents.add(Map.of(
                            "usn", st.getUsn(),
                            "name", st.getUser().getFullName(),
                            "semester", st.getSemester(),
                            "section", st.getSection(),
                            "attendancePercentage", pct
                    ));
                }
            }
        }

        List<Map<String, Object>> schedule = timetableRepo.findByFacultyId(faculty.getId())
                .stream().map(t -> Map.<String, Object>of(
                        "subjectCode", t.getSubject().getCode(),
                        "subjectName", t.getSubject().getName(),
                        "semester", t.getSemester(),
                        "section", t.getSection(),
                        "dayOfWeek", t.getDayOfWeek(),
                        "time", t.getStartTime() + " - " + t.getEndTime(),
                        "classroom", t.getClassroom()
                )).toList();

        List<Map<String, Object>> subjectAnalytics = assignedSubjects.stream().map(subj -> {
            List<MarkRecord> subjMarks = markRepo.findBySubjectId(subj.getId());
            double avg = subjMarks.isEmpty() ? 0.0
                    : Math.round(subjMarks.stream().mapToDouble(MarkRecord::getTotalMarks).average().orElse(0.0) * 10.0) / 10.0;
            return Map.<String, Object>of(
                    "subjectCode", subj.getCode(),
                    "subjectName", subj.getName(),
                    "averageMarks", avg,
                    "evaluatedCount", subjMarks.size()
            );
        }).toList();

        List<Map<String, Object>> announcements = announcementRepo.findTop5ByOrderByCreatedAtDesc()
                .stream().map(an -> Map.<String, Object>of(
                        "id", an.getId(),
                        "title", an.getTitle(),
                        "category", an.getCategory(),
                        "important", an.isImportant(),
                        "authorName", an.getAuthorName()
                )).toList();

        return ResponseEntity.ok(Map.of(
                "profile", Map.of(
                        "fullName", user.getFullName(),
                        "facultyCode", faculty.getFacultyCode(),
                        "department", faculty.getDepartment().getName(),
                        "designation", faculty.getDesignation()
                ),
                "stats", Map.of(
                        "totalAssignedStudents", deptStudents.size(),
                        "assignedSubjectsCount", assignedSubjects.size(),
                        "todaysClassesCount", schedule.size(),
                        "lowAttendanceCount", lowAttendanceStudents.size(),
                        "attendanceCompletion", 92
                ),
                "schedule", schedule,
                "lowAttendanceStudents", lowAttendanceStudents,
                "subjectAnalytics", subjectAnalytics,
                "announcements", announcements
        ));
    }

    @GetMapping("/admin")
    public ResponseEntity<?> adminDashboard(Authentication auth) {
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();

        long totalStudents = studentRepo.count();
        long totalFaculty = facultyRepo.count();
        long totalSubjects = subjectRepo.count();
        long totalDepartments = deptRepo.count();

        List<AttendanceRecord> allAtt = attendanceRepo.findAll();
        long present = allAtt.stream().filter(a -> "PRESENT".equalsIgnoreCase(a.getStatus())).count();
        double overallAttendance = allAtt.isEmpty() ? 0.0 : Math.round((present * 1000.0) / allAtt.size()) / 10.0;

        List<Department> departments = deptRepo.findAll();
        List<Map<String, Object>> departmentStats = departments.stream().map(d -> {
            long stuCount = studentRepo.findByDepartmentId(d.getId()).size();
            return Map.<String, Object>of(
                    "code", d.getCode(),
                    "name", d.getName(),
                    "students", stuCount
            );
        }).toList();

        List<MarkRecord> allMarks = markRepo.findAll();
        Map<String, List<MarkRecord>> bySubject = allMarks.stream()
                .collect(Collectors.groupingBy(m -> m.getSubject().getCode()));
        List<Map<String, Object>> academicAnalytics = bySubject.entrySet().stream().map(e -> {
            double avg = Math.round(e.getValue().stream().mapToDouble(MarkRecord::getTotalMarks).average().orElse(0.0) * 10.0) / 10.0;
            return Map.<String, Object>of(
                    "subjectCode", e.getKey(),
                    "averageMarks", avg
            );
        }).toList();

        List<Map<String, Object>> announcements = announcementRepo.findTop5ByOrderByCreatedAtDesc()
                .stream().map(an -> Map.<String, Object>of(
                        "id", an.getId(),
                        "title", an.getTitle(),
                        "category", an.getCategory(),
                        "important", an.isImportant(),
                        "authorName", an.getAuthorName()
                )).toList();

        return ResponseEntity.ok(Map.of(
                "profile", Map.of(
                        "fullName", user.getFullName(),
                        "role", "Administrator"
                ),
                "stats", Map.of(
                        "totalStudents", totalStudents,
                        "totalFaculty", totalFaculty,
                        "totalSubjects", totalSubjects,
                        "totalDepartments", totalDepartments,
                        "overallAttendance", overallAttendance
                ),
                "departmentStats", departmentStats,
                "academicAnalytics", academicAnalytics,
                "announcements", announcements
        ));
    }
}
