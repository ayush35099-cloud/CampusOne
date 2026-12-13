package com.campusone.controller;

import com.campusone.model.*;
import com.campusone.repository.*;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/api/assignments")
public class AssignmentController {

    private static final long MAX_FILE_BYTES = 2 * 1024 * 1024;
    private static final Set<String> ALLOWED_EXTENSIONS = Set.of("pdf", "txt", "java", "md", "zip", "doc", "docx");

    private final AssignmentRepository assignmentRepo;
    private final AssignmentSubmissionRepository submissionRepo;
    private final SubjectRepository subjectRepo;
    private final FacultyRepository facultyRepo;
    private final StudentRepository studentRepo;
    private final UserRepository userRepo;

    public AssignmentController(AssignmentRepository assignmentRepo, AssignmentSubmissionRepository submissionRepo,
                                SubjectRepository subjectRepo, FacultyRepository facultyRepo,
                                StudentRepository studentRepo, UserRepository userRepo) {
        this.assignmentRepo = assignmentRepo;
        this.submissionRepo = submissionRepo;
        this.subjectRepo = subjectRepo;
        this.facultyRepo = facultyRepo;
        this.studentRepo = studentRepo;
        this.userRepo = userRepo;
    }

    @GetMapping
    public List<Map<String, Object>> listAssignments(Authentication auth) {
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        if (user.getRole() == Role.STUDENT) {
            Student student = studentRepo.findByUser(user).orElseThrow();
            return assignmentRepo.findBySemesterAndSection(student.getSemester(), student.getSection())
                    .stream()
                    .map(a -> {
                        Optional<AssignmentSubmission> sub = submissionRepo.findByAssignmentIdAndStudentId(a.getId(), student.getId());
                        Map<String, Object> m = new LinkedHashMap<>(toDto(a));
                        m.put("submissionStatus", sub.map(AssignmentSubmission::getStatus).orElse("PENDING"));
                        m.put("submissionText", sub.map(AssignmentSubmission::getSubmissionText).orElse(""));
                        m.put("fileName", sub.map(AssignmentSubmission::getFileName).orElse(""));
                        m.put("marksObtained", sub.map(AssignmentSubmission::getMarksObtained).orElse(null));
                        m.put("feedback", sub.map(AssignmentSubmission::getFeedback).orElse(""));
                        m.put("submittedAt", sub.map(s -> s.getSubmittedAt().toString()).orElse(null));
                        return m;
                    }).toList();
        } else if (user.getRole() == Role.FACULTY) {
            Faculty faculty = facultyRepo.findByUser(user).orElseThrow();
            return assignmentRepo.findByFacultyId(faculty.getId()).stream()
                    .map(a -> {
                        Map<String, Object> m = new LinkedHashMap<>(toDto(a));
                        m.put("submissionCount", submissionRepo.findByAssignmentId(a.getId()).size());
                        return m;
                    }).toList();
        } else {
            return assignmentRepo.findAll().stream()
                    .map(a -> {
                        Map<String, Object> m = new LinkedHashMap<>(toDto(a));
                        m.put("submissionCount", submissionRepo.findByAssignmentId(a.getId()).size());
                        return m;
                    }).toList();
        }
    }

    public record AssignmentRequest(String title, String description, Long subjectId, String dueDate, int semester, String section, Integer maxMarks) {}

    @PostMapping
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    public Map<String, Object> createAssignment(Authentication auth, @RequestBody AssignmentRequest req) {
        if (req.title() == null || req.title().isBlank() || req.subjectId() == null || req.dueDate() == null) {
            throw new IllegalArgumentException("Title, subject, and due date are required");
        }
        Subject subject = subjectRepo.findById(req.subjectId())
                .orElseThrow(() -> new NoSuchElementException("Subject not found"));

        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        Faculty faculty;
        if (user.getRole() == Role.FACULTY) {
            faculty = facultyRepo.findByUser(user).orElseThrow();
            if (subject.getFaculty() == null || !subject.getFaculty().getId().equals(faculty.getId())) {
                throw new AccessDeniedException("You are not assigned to subject " + subject.getCode());
            }
        } else {
            faculty = subject.getFaculty() != null ? subject.getFaculty() : facultyRepo.findAll().stream().findFirst().orElseThrow();
        }

        int maxMarks = req.maxMarks() != null && req.maxMarks() > 0 ? req.maxMarks() : 25;
        Assignment saved = assignmentRepo.save(new Assignment(
                req.title().trim(),
                req.description() != null ? req.description().trim() : "",
                subject,
                faculty,
                LocalDate.parse(req.dueDate().trim()),
                req.semester() > 0 ? req.semester() : subject.getSemester(),
                req.section() != null && !req.section().isBlank() ? req.section().trim().toUpperCase() : "A",
                maxMarks
        ));
        return toDto(saved);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    public Map<String, Object> updateAssignment(Authentication auth, @PathVariable Long id, @RequestBody AssignmentRequest req) {
        Assignment a = assignmentRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Assignment not found"));
        verifyAssignmentOwner(auth, a);

        a.setTitle(req.title().trim());
        a.setDescription(req.description() != null ? req.description().trim() : "");
        a.setDueDate(LocalDate.parse(req.dueDate().trim()));
        if (req.maxMarks() != null && req.maxMarks() > 0) {
            a.setMaxMarks(req.maxMarks());
        }
        if (req.section() != null && !req.section().isBlank()) {
            a.setSection(req.section().trim().toUpperCase());
        }
        return toDto(assignmentRepo.save(a));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    @Transactional
    public Map<String, Object> deleteAssignment(Authentication auth, @PathVariable Long id) {
        Assignment a = assignmentRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Assignment not found"));
        verifyAssignmentOwner(auth, a);
        submissionRepo.deleteByAssignmentId(id);
        assignmentRepo.delete(a);
        return Map.of("deleted", true);
    }

    @PostMapping(value = "/{id}/submit", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('STUDENT')")
    @Transactional
    public Map<String, Object> submitAssignmentMultipart(
            Authentication auth,
            @PathVariable Long id,
            @RequestParam(value = "submissionText", required = false) String submissionText,
            @RequestParam(value = "file", required = false) MultipartFile file) throws IOException {
        return handleStudentSubmission(auth, id, submissionText, file);
    }

    public record TextSubmissionRequest(String submissionText) {}

    @PostMapping(value = "/{id}/submit", consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasRole('STUDENT')")
    @Transactional
    public Map<String, Object> submitAssignmentJson(
            Authentication auth,
            @PathVariable Long id,
            @RequestBody TextSubmissionRequest req) throws IOException {
        return handleStudentSubmission(auth, id, req.submissionText(), null);
    }

    private Map<String, Object> handleStudentSubmission(Authentication auth, Long id, String submissionText, MultipartFile file) throws IOException {
        Assignment a = assignmentRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Assignment not found"));
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        Student student = studentRepo.findByUser(user).orElseThrow();

        if (student.getSemester() != a.getSemester() || !student.getSection().equalsIgnoreCase(a.getSection())) {
            throw new AccessDeniedException("This assignment is not assigned to your semester/section");
        }

        boolean hasText = submissionText != null && !submissionText.isBlank();
        boolean hasFile = file != null && !file.isEmpty();
        if (!hasText && !hasFile) {
            throw new IllegalArgumentException("Please provide submission text or attach a supported file");
        }

        AssignmentSubmission sub = submissionRepo.findByAssignmentIdAndStudentId(id, student.getId())
                .orElseGet(AssignmentSubmission::new);
        sub.setAssignment(a);
        sub.setStudent(student);
        sub.setSubmissionText(hasText ? submissionText.trim() : "");
        sub.setStatus("SUBMITTED");
        sub.setSubmittedAt(LocalDateTime.now());

        if (hasFile) {
            if (file.getSize() > MAX_FILE_BYTES) {
                throw new IllegalArgumentException("File exceeds maximum allowed size of 2 MB");
            }
            String original = file.getOriginalFilename() != null ? file.getOriginalFilename() : "submission.txt";
            String ext = original.contains(".") ? original.substring(original.lastIndexOf('.') + 1).toLowerCase() : "";
            if (!ALLOWED_EXTENSIONS.contains(ext)) {
                throw new IllegalArgumentException("Unsupported file type. Allowed: " + ALLOWED_EXTENSIONS);
            }
            sub.setFileName(original);
            sub.setFileType(file.getContentType());
            sub.setFileSize(file.getSize());
            sub.setFileContent(file.getBytes());
        }

        AssignmentSubmission saved = submissionRepo.save(sub);
        return Map.of(
                "id", saved.getId(),
                "status", saved.getStatus(),
                "fileName", saved.getFileName() != null ? saved.getFileName() : "",
                "submittedAt", saved.getSubmittedAt().toString()
        );
    }

    @GetMapping("/{id}/submissions")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    public List<Map<String, Object>> listSubmissions(Authentication auth, @PathVariable Long id) {
        Assignment a = assignmentRepo.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Assignment not found"));
        verifyAssignmentOwner(auth, a);

        return submissionRepo.findByAssignmentId(id).stream().map(s -> Map.<String, Object>ofEntries(
                Map.entry("id", s.getId()),
                Map.entry("studentId", s.getStudent().getId()),
                Map.entry("usn", s.getStudent().getUsn()),
                Map.entry("studentName", s.getStudent().getUser().getFullName()),
                Map.entry("submissionText", s.getSubmissionText() != null ? s.getSubmissionText() : ""),
                Map.entry("fileName", s.getFileName() != null ? s.getFileName() : ""),
                Map.entry("hasFile", s.getFileContent() != null && s.getFileContent().length > 0),
                Map.entry("status", s.getStatus()),
                Map.entry("marksObtained", s.getMarksObtained() != null ? s.getMarksObtained() : ""),
                Map.entry("feedback", s.getFeedback() != null ? s.getFeedback() : ""),
                Map.entry("submittedAt", s.getSubmittedAt().toString())
        )).toList();
    }

    public record EvaluateRequest(double marksObtained, String feedback) {}

    @PostMapping("/submissions/{submissionId}/evaluate")
    @PreAuthorize("hasAnyRole('FACULTY','ADMIN')")
    public Map<String, Object> evaluateSubmission(
            Authentication auth,
            @PathVariable Long submissionId,
            @RequestBody EvaluateRequest req) {
        AssignmentSubmission sub = submissionRepo.findById(submissionId)
                .orElseThrow(() -> new NoSuchElementException("Submission not found"));
        verifyAssignmentOwner(auth, sub.getAssignment());

        int max = sub.getAssignment().getMaxMarks();
        if (req.marksObtained() < 0 || req.marksObtained() > max) {
            throw new IllegalArgumentException("Marks must be between 0 and " + max);
        }

        sub.setMarksObtained(req.marksObtained());
        sub.setFeedback(req.feedback() != null ? req.feedback().trim() : "");
        sub.setStatus("EVALUATED");
        sub.setEvaluatedAt(LocalDateTime.now());
        submissionRepo.save(sub);

        return Map.of("id", sub.getId(), "status", sub.getStatus(), "marksObtained", sub.getMarksObtained());
    }

    @GetMapping("/submissions/{submissionId}/file")
    public ResponseEntity<byte[]> downloadSubmissionFile(Authentication auth, @PathVariable Long submissionId) {
        AssignmentSubmission sub = submissionRepo.findById(submissionId)
                .orElseThrow(() -> new NoSuchElementException("Submission not found"));
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        if (user.getRole() == Role.STUDENT && !sub.getStudent().getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Cannot access another student's submission file");
        }
        if (user.getRole() == Role.FACULTY) {
            verifyAssignmentOwner(auth, sub.getAssignment());
        }
        if (sub.getFileContent() == null) {
            throw new NoSuchElementException("No file attached to this submission");
        }
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + sub.getFileName() + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(sub.getFileContent());
    }

    private void verifyAssignmentOwner(Authentication auth, Assignment a) {
        boolean isAdmin = auth.getAuthorities().stream().anyMatch(g -> g.getAuthority().equals("ROLE_ADMIN"));
        if (!isAdmin) {
            User user = userRepo.findByUsername(auth.getName()).orElseThrow();
            Faculty faculty = facultyRepo.findByUser(user).orElseThrow();
            if (!a.getFaculty().getId().equals(faculty.getId())) {
                throw new AccessDeniedException("You can only manage your own assignments");
            }
        }
    }

    private Map<String, Object> toDto(Assignment a) {
        return Map.ofEntries(
                Map.entry("id", a.getId()),
                Map.entry("title", a.getTitle()),
                Map.entry("description", a.getDescription() != null ? a.getDescription() : ""),
                Map.entry("subjectId", a.getSubject().getId()),
                Map.entry("subjectCode", a.getSubject().getCode()),
                Map.entry("subjectName", a.getSubject().getName()),
                Map.entry("facultyName", a.getFaculty().getUser().getFullName()),
                Map.entry("dueDate", a.getDueDate().toString()),
                Map.entry("semester", a.getSemester()),
                Map.entry("section", a.getSection()),
                Map.entry("maxMarks", a.getMaxMarks())
        );
    }
}
