package com.campusone.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "assignments")
public class Assignment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 180)
    private String title;

    @Column(length = 1000)
    private String description;

    @ManyToOne(optional = false)
    @JoinColumn(name = "subject_id", nullable = false)
    private Subject subject;

    @ManyToOne(optional = false)
    @JoinColumn(name = "faculty_id", nullable = false)
    private Faculty faculty;

    @Column(nullable = false)
    private LocalDate dueDate;

    @Column(nullable = false)
    private int semester;

    @Column(nullable = false, length = 10)
    private String section;

    @Column(columnDefinition = "INT DEFAULT 25")
    private int maxMarks = 25;

    public Assignment() {}

    public Assignment(String title, String description, Subject subject, Faculty faculty, LocalDate dueDate, int semester, String section) {
        this(title, description, subject, faculty, dueDate, semester, section, 25);
    }

    public Assignment(String title, String description, Subject subject, Faculty faculty, LocalDate dueDate, int semester, String section, int maxMarks) {
        this.title = title;
        this.description = description;
        this.subject = subject;
        this.faculty = faculty;
        this.dueDate = dueDate;
        this.semester = semester;
        this.section = section;
        this.maxMarks = maxMarks;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Subject getSubject() { return subject; }
    public void setSubject(Subject subject) { this.subject = subject; }
    public Faculty getFaculty() { return faculty; }
    public void setFaculty(Faculty faculty) { this.faculty = faculty; }
    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }
    public int getSemester() { return semester; }
    public void setSemester(int semester) { this.semester = semester; }
    public String getSection() { return section; }
    public void setSection(String section) { this.section = section; }
    public int getMaxMarks() { return maxMarks; }
    public void setMaxMarks(int maxMarks) { this.maxMarks = maxMarks; }
}
