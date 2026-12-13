package com.campusone.controller;

import com.campusone.model.*;
import com.campusone.repository.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/faculty")
public class FacultyController {

    private final FacultyRepository facultyRepo;
    private final UserRepository userRepo;
    private final DepartmentRepository deptRepo;
    private final SubjectRepository subjectRepo;
    private final PasswordEncoder passwordEncoder;

    public FacultyController(FacultyRepository facultyRepo, UserRepository userRepo,
                             DepartmentRepository deptRepo, SubjectRepository subjectRepo,
                             PasswordEncoder passwordEncoder) {
        this.facultyRepo = facultyRepo;
        this.userRepo = userRepo;
        this.deptRepo = deptRepo;
        this.subjectRepo = subjectRepo;
        this.passwordEncoder = passwordEncoder;
    }

    @GetMapping
    public List<Map<String, Object>> listFaculty(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) Long departmentId) {
        String q = search == null ? "" : search.trim().toLowerCase();
        return facultyRepo.findAll().stream()
                .filter(f -> departmentId == null || f.getDepartment().getId().equals(departmentId))
                .filter(f -> q.isEmpty()
                        || f.getFacultyCode().toLowerCase().contains(q)
                        || f.getUser().getFullName().toLowerCase().contains(q)
                        || f.getUser().getEmail().toLowerCase().contains(q)
                        || f.getDepartment().getCode().toLowerCase().contains(q))
                .map(this::toFacultyDto)
                .toList();
    }

    public record FacultyRequest(
            String username,
            String password,
            String fullName,
            String email,
            String facultyCode,
            String phone,
            Long departmentId,
            String designation,
            List<Long> subjectIds
    ) {}

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public Map<String, Object> createFaculty(@RequestBody FacultyRequest req) {
        validateFaculty(req, true);
        String code = req.facultyCode().trim().toUpperCase();
        if (facultyRepo.findByFacultyCode(code).isPresent()) {
            throw new IllegalArgumentException("Faculty code already exists: " + code);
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
                Role.FACULTY
        ));

        Faculty faculty = facultyRepo.save(new Faculty(
                user,
                code,
                req.phone() != null ? req.phone().trim() : "",
                dept,
                req.designation() != null ? req.designation().trim() : "Assistant Professor"
        ));

        assignSubjects(faculty, req.subjectIds());
        return toFacultyDto(faculty);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public Map<String, Object> updateFaculty(@PathVariable Long id, @RequestBody FacultyRequest req) {
        validateFaculty(req, false);
        Faculty faculty = facultyRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Faculty not found"));
        Department dept = deptRepo.findById(req.departmentId())
                .orElseThrow(() -> new NoSuchElementException("Department not found"));

        User user = faculty.getUser();
        user.setFullName(req.fullName().trim());
        user.setEmail(req.email().trim());
        if (req.password() != null && !req.password().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(req.password()));
        }
        userRepo.save(user);

        faculty.setFacultyCode(req.facultyCode().trim().toUpperCase());
        faculty.setPhone(req.phone() != null ? req.phone().trim() : "");
        faculty.setDepartment(dept);
        faculty.setDesignation(req.designation() != null ? req.designation().trim() : "Assistant Professor");
        facultyRepo.save(faculty);

        if (req.subjectIds() != null) {
            assignSubjects(faculty, req.subjectIds());
        }
        return toFacultyDto(faculty);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public Map<String, Object> deleteFaculty(@PathVariable Long id) {
        Faculty faculty = facultyRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Faculty not found"));
        for (Subject s : subjectRepo.findByFacultyId(id)) {
            s.setFaculty(null);
            subjectRepo.save(s);
        }
        User user = faculty.getUser();
        facultyRepo.delete(faculty);
        userRepo.delete(user);
        return Map.of("deleted", true);
    }

    private void assignSubjects(Faculty faculty, List<Long> subjectIds) {
        // Unassign previous subjects not in new list
        for (Subject existing : subjectRepo.findByFacultyId(faculty.getId())) {
            if (subjectIds == null || !subjectIds.contains(existing.getId())) {
                existing.setFaculty(null);
                subjectRepo.save(existing);
            }
        }
        if (subjectIds != null) {
            for (Long sid : subjectIds) {
                Subject s = subjectRepo.findById(sid)
                        .orElseThrow(() -> new NoSuchElementException("Subject not found: " + sid));
                s.setFaculty(faculty);
                subjectRepo.save(s);
            }
        }
    }

    private void validateFaculty(FacultyRequest req, boolean requireCredentials) {
        if (req.fullName() == null || req.fullName().isBlank()) throw new IllegalArgumentException("Full name is required");
        if (req.email() == null || req.email().isBlank()) throw new IllegalArgumentException("Email is required");
        if (req.facultyCode() == null || req.facultyCode().isBlank()) throw new IllegalArgumentException("Faculty ID is required");
        if (req.departmentId() == null) throw new IllegalArgumentException("Department is required");
        if (requireCredentials) {
            if (req.username() == null || req.username().isBlank()) throw new IllegalArgumentException("Username is required");
            if (req.password() == null || req.password().length() < 6) throw new IllegalArgumentException("Password must be at least 6 characters");
        }
    }

    private Map<String, Object> toFacultyDto(Faculty f) {
        List<Map<String, Object>> subjects = subjectRepo.findByFacultyId(f.getId()).stream()
                .map(s -> Map.<String, Object>of("id", s.getId(), "code", s.getCode(), "name", s.getName(), "semester", s.getSemester()))
                .toList();
        return Map.ofEntries(
                Map.entry("id", f.getId()),
                Map.entry("username", f.getUser().getUsername()),
                Map.entry("fullName", f.getUser().getFullName()),
                Map.entry("email", f.getUser().getEmail()),
                Map.entry("facultyCode", f.getFacultyCode()),
                Map.entry("phone", f.getPhone() != null ? f.getPhone() : ""),
                Map.entry("departmentId", f.getDepartment().getId()),
                Map.entry("departmentCode", f.getDepartment().getCode()),
                Map.entry("departmentName", f.getDepartment().getName()),
                Map.entry("designation", f.getDesignation() != null ? f.getDesignation() : ""),
                Map.entry("assignedSubjects", subjects)
        );
    }
}
