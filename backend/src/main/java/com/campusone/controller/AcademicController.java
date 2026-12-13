package com.campusone.controller;

import com.campusone.model.Department;
import com.campusone.model.Faculty;
import com.campusone.model.Subject;
import com.campusone.repository.DepartmentRepository;
import com.campusone.repository.FacultyRepository;
import com.campusone.repository.SubjectRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api")
public class AcademicController {

    private final DepartmentRepository deptRepo;
    private final SubjectRepository subjectRepo;
    private final FacultyRepository facultyRepo;

    public AcademicController(DepartmentRepository deptRepo, SubjectRepository subjectRepo, FacultyRepository facultyRepo) {
        this.deptRepo = deptRepo;
        this.subjectRepo = subjectRepo;
        this.facultyRepo = facultyRepo;
    }

    @GetMapping("/departments")
    public List<Department> listDepartments() {
        return deptRepo.findAll();
    }

    public record DeptRequest(String code, String name) {}

    @PostMapping("/departments")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> createDepartment(@RequestBody DeptRequest req) {
        if (req.code() == null || req.code().isBlank() || req.name() == null || req.name().isBlank()) {
            throw new IllegalArgumentException("Department code and name are required");
        }
        String code = req.code().trim().toUpperCase();
        if (deptRepo.findByCode(code).isPresent()) {
            throw new IllegalArgumentException("Department code already exists: " + code);
        }
        return ResponseEntity.ok(deptRepo.save(new Department(code, req.name().trim())));
    }

    @GetMapping("/subjects")
    public List<Map<String, Object>> listSubjects(
            @RequestParam(required = false) Long facultyId,
            @RequestParam(required = false) Long departmentId,
            @RequestParam(required = false) Integer semester) {
        List<Subject> subjects;
        if (facultyId != null) {
            subjects = subjectRepo.findByFacultyId(facultyId);
        } else if (semester != null && departmentId != null) {
            subjects = subjectRepo.findBySemesterAndDepartmentId(semester, departmentId);
        } else if (departmentId != null) {
            subjects = subjectRepo.findByDepartmentId(departmentId);
        } else {
            subjects = subjectRepo.findAll();
        }
        return subjects.stream().map(this::toSubjectDto).toList();
    }

    public record SubjectRequest(String code, String name, int semester, int credits, Long departmentId, Long facultyId) {}

    @PostMapping("/subjects")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> createSubject(@RequestBody SubjectRequest req) {
        if (req.code() == null || req.code().isBlank() || req.name() == null || req.name().isBlank()) {
            throw new IllegalArgumentException("Subject code and name are required");
        }
        String code = req.code().trim().toUpperCase();
        if (subjectRepo.findByCode(code).isPresent()) {
            throw new IllegalArgumentException("Subject code already exists: " + code);
        }
        Department dept = deptRepo.findById(req.departmentId())
                .orElseThrow(() -> new NoSuchElementException("Department not found"));
        Faculty faculty = req.facultyId() != null
                ? facultyRepo.findById(req.facultyId()).orElseThrow(() -> new NoSuchElementException("Faculty not found"))
                : null;
        Subject saved = subjectRepo.save(new Subject(code, req.name().trim(), req.semester(), req.credits(), dept, faculty));
        return toSubjectDto(saved);
    }

    @PutMapping("/subjects/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> updateSubject(@PathVariable Long id, @RequestBody SubjectRequest req) {
        Subject subject = subjectRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Subject not found"));
        Department dept = deptRepo.findById(req.departmentId())
                .orElseThrow(() -> new NoSuchElementException("Department not found"));
        Faculty faculty = req.facultyId() != null
                ? facultyRepo.findById(req.facultyId()).orElseThrow(() -> new NoSuchElementException("Faculty not found"))
                : null;
        subject.setCode(req.code().trim().toUpperCase());
        subject.setName(req.name().trim());
        subject.setSemester(req.semester());
        subject.setCredits(req.credits());
        subject.setDepartment(dept);
        subject.setFaculty(faculty);
        return toSubjectDto(subjectRepo.save(subject));
    }

    @DeleteMapping("/subjects/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteSubject(@PathVariable Long id) {
        if (!subjectRepo.existsById(id)) {
            throw new NoSuchElementException("Subject not found");
        }
        subjectRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("deleted", true));
    }

    private Map<String, Object> toSubjectDto(Subject s) {
        return Map.of(
                "id", s.getId(),
                "code", s.getCode(),
                "name", s.getName(),
                "semester", s.getSemester(),
                "credits", s.getCredits(),
                "departmentId", s.getDepartment().getId(),
                "departmentCode", s.getDepartment().getCode(),
                "departmentName", s.getDepartment().getName(),
                "facultyId", s.getFaculty() != null ? s.getFaculty().getId() : "",
                "facultyName", s.getFaculty() != null ? s.getFaculty().getUser().getFullName() : "Unassigned"
        );
    }
}
