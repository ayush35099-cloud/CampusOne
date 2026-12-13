package com.campusone.controller;

import com.campusone.model.*;
import com.campusone.repository.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentRepository studentRepo;
    private final UserRepository userRepo;
    private final DepartmentRepository deptRepo;
    private final AttendanceRepository attendanceRepo;
    private final MarkRepository markRepo;
    private final AssignmentSubmissionRepository submissionRepo;
    private final JavaLabProgressRepository labProgressRepo;
    private final PasswordEncoder passwordEncoder;

    public StudentController(StudentRepository studentRepo, UserRepository userRepo, DepartmentRepository deptRepo,
                             AttendanceRepository attendanceRepo, MarkRepository markRepo,
                             AssignmentSubmissionRepository submissionRepo, JavaLabProgressRepository labProgressRepo,
                             PasswordEncoder passwordEncoder) {
        this.studentRepo = studentRepo;
        this.userRepo = userRepo;
        this.deptRepo = deptRepo;
        this.attendanceRepo = attendanceRepo;
        this.markRepo = markRepo;
        this.submissionRepo = submissionRepo;
        this.labProgressRepo = labProgressRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','FACULTY')")
    public List<Map<String, Object>> listStudents(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Integer semester,
            @RequestParam(required = false) String section) {
        String q = search == null ? "" : search.trim().toLowerCase();
        return studentRepo.findAll().stream()
                .filter(s -> departmentId == null || s.getDepartment().getId().equals(departmentId))
                .filter(s -> semester == null || s.getSemester() == semester)
                .filter(s -> section == null || section.isBlank() || s.getSection().equalsIgnoreCase(section.trim()))
                .filter(s -> q.isEmpty()
                        || s.getUsn().toLowerCase().contains(q)
                        || s.getUser().getFullName().toLowerCase().contains(q)
                        || s.getUser().getEmail().toLowerCase().contains(q)
                        || s.getDepartment().getCode().toLowerCase().contains(q))
                .map(this::toStudentDto)
                .toList();
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('STUDENT')")
    public Map<String, Object> myProfile(Authentication auth) {
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        Student student = studentRepo.findByUser(user).orElseThrow();
        return toStudentDto(student);
    }

    public record StudentRequest(
            String username,
            String password,
            String fullName,
            String email,
            String usn,
            String phone,
            Long departmentId,
            int semester,
            String section,
            String academicYear
    ) {}

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public Map<String, Object> createStudent(@RequestBody StudentRequest req) {
        validateStudentFields(req, true);
        String usn = req.usn().trim().toUpperCase();
        if (studentRepo.findByUsn(usn).isPresent()) {
            throw new IllegalArgumentException("USN already exists: " + usn);
        }
        String username = req.username().trim();
        if (userRepo.findByUsername(username).isPresent()) {
            throw new IllegalArgumentException("Username already exists: " + username);
        }
        if (userRepo.findByEmail(req.email().trim()).isPresent()) {
            throw new IllegalArgumentException("Email already exists: " + req.email().trim());
        }

        Department dept = deptRepo.findById(req.departmentId())
                .orElseThrow(() -> new NoSuchElementException("Department not found"));

        User user = userRepo.save(new User(
                username,
                req.email().trim(),
                passwordEncoder.encode(req.password()),
                req.fullName().trim(),
                Role.STUDENT
        ));

        Student student = studentRepo.save(new Student(
                user,
                usn,
                req.phone() != null ? req.phone().trim() : "",
                dept,
                req.semester(),
                req.section().trim().toUpperCase(),
                req.academicYear().trim()
        ));

        return toStudentDto(student);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public Map<String, Object> updateStudent(@PathVariable Long id, @RequestBody StudentRequest req) {
        validateStudentFields(req, false);
        Student student = studentRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Student not found"));
        Department dept = deptRepo.findById(req.departmentId())
                .orElseThrow(() -> new NoSuchElementException("Department not found"));

        String usn = req.usn().trim().toUpperCase();
        studentRepo.findByUsn(usn).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new IllegalArgumentException("USN already exists: " + usn);
            }
        });

        User user = student.getUser();
        user.setFullName(req.fullName().trim());
        user.setEmail(req.email().trim());
        if (req.password() != null && !req.password().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(req.password()));
        }
        userRepo.save(user);

        student.setUsn(usn);
        student.setPhone(req.phone() != null ? req.phone().trim() : "");
        student.setDepartment(dept);
        student.setSemester(req.semester());
        student.setSection(req.section().trim().toUpperCase());
        student.setAcademicYear(req.academicYear().trim());

        return toStudentDto(studentRepo.save(student));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public Map<String, Object> deleteStudent(@PathVariable Long id) {
        Student student = studentRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Student not found"));
        User user = student.getUser();
        labProgressRepo.deleteByStudentId(id);
        submissionRepo.deleteByStudentId(id);
        attendanceRepo.deleteByStudentId(id);
        markRepo.deleteByStudentId(id);
        studentRepo.delete(student);
        userRepo.delete(user);
        return Map.of("deleted", true);
    }

    private void validateStudentFields(StudentRequest req, boolean requireCredentials) {
        if (req.fullName() == null || req.fullName().isBlank()) throw new IllegalArgumentException("Full name is required");
        if (req.email() == null || req.email().isBlank()) throw new IllegalArgumentException("Email is required");
        if (req.usn() == null || req.usn().isBlank()) throw new IllegalArgumentException("USN is required");
        if (req.departmentId() == null) throw new IllegalArgumentException("Department is required");
        if (req.semester() < 1 || req.semester() > 8) throw new IllegalArgumentException("Semester must be between 1 and 8");
        if (req.section() == null || req.section().isBlank()) throw new IllegalArgumentException("Section is required");
        if (req.academicYear() == null || req.academicYear().isBlank()) throw new IllegalArgumentException("Academic year is required");
        if (requireCredentials) {
            if (req.username() == null || req.username().isBlank()) throw new IllegalArgumentException("Username is required");
            if (req.password() == null || req.password().length() < 6) throw new IllegalArgumentException("Password must be at least 6 characters");
        }
    }

    private Map<String, Object> toStudentDto(Student s) {
        return Map.ofEntries(
                Map.entry("id", s.getId()),
                Map.entry("username", s.getUser().getUsername()),
                Map.entry("fullName", s.getUser().getFullName()),
                Map.entry("email", s.getUser().getEmail()),
                Map.entry("usn", s.getUsn()),
                Map.entry("phone", s.getPhone() != null ? s.getPhone() : ""),
                Map.entry("departmentId", s.getDepartment().getId()),
                Map.entry("departmentCode", s.getDepartment().getCode()),
                Map.entry("departmentName", s.getDepartment().getName()),
                Map.entry("semester", s.getSemester()),
                Map.entry("section", s.getSection()),
                Map.entry("academicYear", s.getAcademicYear())
        );
    }
}
