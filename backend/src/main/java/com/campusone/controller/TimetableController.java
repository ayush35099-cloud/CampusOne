package com.campusone.controller;

import com.campusone.model.*;
import com.campusone.repository.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalTime;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@RestController
@RequestMapping("/api/timetable")
public class TimetableController {

    private final TimetableRepository timetableRepo;
    private final SubjectRepository subjectRepo;
    private final FacultyRepository facultyRepo;
    private final StudentRepository studentRepo;
    private final UserRepository userRepo;

    public TimetableController(TimetableRepository timetableRepo, SubjectRepository subjectRepo,
                               FacultyRepository facultyRepo, StudentRepository studentRepo, UserRepository userRepo) {
        this.timetableRepo = timetableRepo;
        this.subjectRepo = subjectRepo;
        this.facultyRepo = facultyRepo;
        this.studentRepo = studentRepo;
        this.userRepo = userRepo;
    }

    @GetMapping
    public List<Map<String, Object>> getTimetable(
            Authentication auth,
            @RequestParam(required = false) Integer semester,
            @RequestParam(required = false) String section) {
        User user = userRepo.findByUsername(auth.getName()).orElseThrow();
        List<TimetableEntry> entries;

        if (user.getRole() == Role.STUDENT) {
            Student student = studentRepo.findByUser(user).orElseThrow();
            entries = timetableRepo.findBySemesterAndSection(student.getSemester(), student.getSection());
        } else if (user.getRole() == Role.FACULTY) {
            Faculty faculty = facultyRepo.findByUser(user).orElseThrow();
            entries = timetableRepo.findByFacultyId(faculty.getId());
        } else {
            if (semester != null && section != null && !section.isBlank()) {
                entries = timetableRepo.findBySemesterAndSection(semester, section.trim().toUpperCase());
            } else {
                entries = timetableRepo.findAll();
            }
        }

        return entries.stream().map(this::toDto).toList();
    }

    public record TimetableRequest(
            Long subjectId,
            Long facultyId,
            int semester,
            String section,
            String dayOfWeek,
            String startTime,
            String endTime,
            String classroom
    ) {}

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> createEntry(@RequestBody TimetableRequest req) {
        return saveOrUpdate(null, req);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> updateEntry(@PathVariable Long id, @RequestBody TimetableRequest req) {
        if (!timetableRepo.existsById(id)) {
            throw new NoSuchElementException("Timetable entry not found");
        }
        return saveOrUpdate(id, req);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Map<String, Object> deleteEntry(@PathVariable Long id) {
        if (!timetableRepo.existsById(id)) {
            throw new NoSuchElementException("Timetable entry not found");
        }
        timetableRepo.deleteById(id);
        return Map.of("deleted", true);
    }

    private Map<String, Object> saveOrUpdate(Long existingId, TimetableRequest req) {
        if (req.subjectId() == null || req.facultyId() == null || req.dayOfWeek() == null
                || req.startTime() == null || req.endTime() == null || req.classroom() == null || req.classroom().isBlank()) {
            throw new IllegalArgumentException("All timetable fields are required");
        }
        LocalTime start = LocalTime.parse(req.startTime().trim());
        LocalTime end = LocalTime.parse(req.endTime().trim());
        if (!end.isAfter(start)) {
            throw new IllegalArgumentException("End time must be after start time");
        }

        String day = req.dayOfWeek().trim().toUpperCase();
        String room = req.classroom().trim();
        String sec = req.section().trim().toUpperCase();

        // Check overlapping entries on the same day
        List<TimetableEntry> sameDay = timetableRepo.findByDayOfWeek(day);
        for (TimetableEntry e : sameDay) {
            if (existingId != null && e.getId().equals(existingId)) continue;
            LocalTime eStart = LocalTime.parse(e.getStartTime());
            LocalTime eEnd = LocalTime.parse(e.getEndTime());
            boolean overlaps = start.isBefore(eEnd) && end.isAfter(eStart);
            if (overlaps) {
                if (e.getFaculty().getId().equals(req.facultyId())) {
                    throw new IllegalArgumentException("Timetable conflict: Faculty already has a class at this time on " + day);
                }
                if (e.getClassroom().equalsIgnoreCase(room)) {
                    throw new IllegalArgumentException("Timetable conflict: Classroom " + room + " is already occupied at this time on " + day);
                }
                if (e.getSemester() == req.semester() && e.getSection().equalsIgnoreCase(sec)) {
                    throw new IllegalArgumentException("Timetable conflict: Semester " + req.semester() + " Section " + sec + " already has a class at this time on " + day);
                }
            }
        }

        Subject subject = subjectRepo.findById(req.subjectId())
                .orElseThrow(() -> new NoSuchElementException("Subject not found"));
        Faculty faculty = facultyRepo.findById(req.facultyId())
                .orElseThrow(() -> new NoSuchElementException("Faculty not found"));

        TimetableEntry entry = existingId != null
                ? timetableRepo.findById(existingId).orElseThrow()
                : new TimetableEntry();

        entry.setSubject(subject);
        entry.setFaculty(faculty);
        entry.setSemester(req.semester());
        entry.setSection(sec);
        entry.setDayOfWeek(day);
        entry.setStartTime(req.startTime().trim());
        entry.setEndTime(req.endTime().trim());
        entry.setClassroom(room);

        return toDto(timetableRepo.save(entry));
    }

    private Map<String, Object> toDto(TimetableEntry t) {
        return Map.ofEntries(
                Map.entry("id", t.getId()),
                Map.entry("subjectId", t.getSubject().getId()),
                Map.entry("subjectCode", t.getSubject().getCode()),
                Map.entry("subjectName", t.getSubject().getName()),
                Map.entry("facultyId", t.getFaculty().getId()),
                Map.entry("facultyName", t.getFaculty().getUser().getFullName()),
                Map.entry("semester", t.getSemester()),
                Map.entry("section", t.getSection()),
                Map.entry("dayOfWeek", t.getDayOfWeek()),
                Map.entry("startTime", t.getStartTime()),
                Map.entry("endTime", t.getEndTime()),
                Map.entry("classroom", t.getClassroom())
        );
    }
}
