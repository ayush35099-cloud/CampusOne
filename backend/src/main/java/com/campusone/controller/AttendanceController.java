package com.campusone.controller;

import com.campusone.model.*;
import com.campusone.repository.*;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/attendance")
public class AttendanceController {

    private final AttendanceRepository attendanceRepo;
    private final StudentRepository studentRepo;
    private final SubjectRepository subjectRepo;
    private final FacultyRepository facultyRepo;
    private final UserRepository userRepo;

    public AttendanceController(AttendanceRepository attendanceRepo, StudentRepository studentRepo,
                                SubjectRepository subjectRepo, FacultyRepository facultyRepo, UserRepository userRepo) {
        this.attendanceRepo = attendanceRepo;
        this.studentRepo = studentRepo;
        this.subjectRepo = subjectRepo;
        this.facultyRepo = facultyRepo;
        this.userRepo = userRepo;
    }

    @GetMapping("/student")
    @PreAuthorize("hasRole('STUDENT')")
    public Map<String, Object> getStudentAttendance(Authentication auth) {
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        Student student = studentRepo.findByUser(user).orElseThrow();

        List<AttendanceRecord> records = attendanceRepo.findByStudentIdOrderByDateDesc(student.getId());
        long total = records.size();
        long present = records.stream().filter(r -> "PRESENT".equalsIgnoreCase(r.getStatus())).count();
        long absent = total - present;
        double overallPct = total == 0 ? 0.0 : Math.round((present * 1000.0) / total) / 10.0;

        Map<Long, List<AttendanceRecord>> bySubject = records.stream()
                .collect(Collectors.groupingBy(r -> r.getSubject().getId()));

        List<Map<String, Object>> subjectSummary = bySubject.values().stream().map(list -> {
            Subject s = list.get(0).getSubject();
            long sTotal = list.size();
            long sPresent = list.stream().filter(r -> "PRESENT".equalsIgnoreCase(r.getStatus())).count();
            long sAbsent = sTotal - sPresent;
            double pct = sTotal == 0 ? 0.0 : Math.round((sPresent * 1000.0) / sTotal) / 10.0;
            return Map.<String, Object>of(
                    "subjectId", s.getId(),
                    "subjectCode", s.getCode(),
                    "subjectName", s.getName(),
                    "totalClasses", sTotal,
                    "presentClasses", sPresent,
                    "absentClasses", sAbsent,
                    "percentage", pct,
                    "belowThreshold", pct < 75.0
            );
        }).toList();

        List<Map<String, Object>> history = records.stream().map(r -> Map.<String, Object>of(
                "id", r.getId(),
                "date", r.getDate().toString(),
                "subjectCode", r.getSubject().getCode(),
                "subjectName", r.getSubject().getName(),
                "status", r.getStatus()
        )).toList();

        return Map.of(
                "overallPercentage", overallPct,
                "totalClasses", total,
                "presentClasses", present,
                "absentClasses", absent,
                "belowThreshold", overallPct < 75.0 && total > 0,
                "subjectSummary", subjectSummary,
                "history", history
        );
    }

    @GetMapping("/session")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    public List<Map<String, Object>> getAttendanceSession(
            Authentication auth,
            @RequestParam Long subjectId,
            @RequestParam int semester,
            @RequestParam String section,
            @RequestParam String date) {
        Subject subject = verifySubjectAccess(auth, subjectId);
        LocalDate parsedDate = LocalDate.parse(date);

        List<Student> students = studentRepo.findBySemesterAndSection(semester, section.trim().toUpperCase())
                .stream()
                .filter(s -> s.getDepartment().getId().equals(subject.getDepartment().getId()))
                .toList();

        Map<Long, String> existingByStudent = attendanceRepo.findBySubjectIdAndDate(subjectId, parsedDate)
                .stream()
                .collect(Collectors.toMap(a -> a.getStudent().getId(), AttendanceRecord::getStatus, (a, b) -> b));

        return students.stream().map(st -> Map.<String, Object>of(
                "studentId", st.getId(),
                "usn", st.getUsn(),
                "fullName", st.getUser().getFullName(),
                "status", existingByStudent.getOrDefault(st.getId(), "PRESENT"),
                "alreadySaved", existingByStudent.containsKey(st.getId())
        )).toList();
    }

    public record StudentAttendanceItem(Long studentId, String status) {}
    public record SaveAttendanceRequest(Long subjectId, String date, List<StudentAttendanceItem> entries) {}

    @PostMapping("/session")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    @Transactional
    public Map<String, Object> saveAttendanceSession(Authentication auth, @RequestBody SaveAttendanceRequest req) {
        if (req.subjectId() == null || req.date() == null || req.entries() == null) {
            throw new IllegalArgumentException("Subject, date, and attendance entries are required");
        }
        Subject subject = verifySubjectAccess(auth, req.subjectId());
        LocalDate parsedDate = LocalDate.parse(req.date());

        int savedCount = 0;
        for (StudentAttendanceItem item : req.entries()) {
            String status = item.status() != null ? item.status().trim().toUpperCase() : "";
            if (!status.equals("PRESENT") && !status.equals("ABSENT")) {
                throw new IllegalArgumentException("Invalid attendance status: " + item.status());
            }
            Student student = studentRepo.findById(item.studentId())
                    .orElseThrow(() -> new NoSuchElementException("Student not found: " + item.studentId()));

            AttendanceRecord record = attendanceRepo
                    .findByStudentIdAndSubjectIdAndDate(student.getId(), subject.getId(), parsedDate)
                    .orElseGet(() -> new AttendanceRecord(student, subject, parsedDate, status));
            record.setStatus(status);
            attendanceRepo.save(record);
            savedCount++;
        }

        return Map.of("saved", savedCount, "date", parsedDate.toString(), "subjectCode", subject.getCode());
    }

    @GetMapping("/history")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    public List<Map<String, Object>> getSubjectAttendanceHistory(Authentication auth, @RequestParam Long subjectId) {
        verifySubjectAccess(auth, subjectId);
        return attendanceRepo.findBySubjectIdOrderByDateDesc(subjectId).stream()
                .map(r -> Map.<String, Object>of(
                        "id", r.getId(),
                        "date", r.getDate().toString(),
                        "usn", r.getStudent().getUsn(),
                        "studentName", r.getStudent().getUser().getFullName(),
                        "section", r.getStudent().getSection(),
                        "status", r.getStatus()
                )).toList();
    }

    private Subject verifySubjectAccess(Authentication auth, Long subjectId) {
        Subject subject = subjectRepo.findById(subjectId)
                .orElseThrow(() -> new NoSuchElementException("Subject not found"));
        boolean isAdmin = auth.getAuthorities().stream().anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        if (!isAdmin) {
            User user = userRepo.findByUsername(auth.getName()).orElseThrow();
            Faculty faculty = facultyRepo.findByUser(user).orElseThrow();
            if (subject.getFaculty() == null || !subject.getFaculty().getId().equals(faculty.getId())) {
                throw new AccessDeniedException("You are not assigned to subject " + subject.getCode());
            }
        }
        return subject;
    }
}
