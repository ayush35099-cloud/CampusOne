package com.campusone.model;

import jakarta.persistence.*;

@Entity
@Table(name = "marks")
public class MarkRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(optional = false)
    @JoinColumn(name = "subject_id", nullable = false)
    private Subject subject;

    @Column(columnDefinition = "DOUBLE DEFAULT 0")
    private double ia1;

    @Column(columnDefinition = "DOUBLE DEFAULT 0")
    private double ia2;

    @Column(columnDefinition = "DOUBLE DEFAULT 0")
    private double ia3;

    @Column(nullable = false)
    private double internalMarks;

    @Column(nullable = false)
    private double assignmentMarks;

    @Column(nullable = false)
    private double practicalMarks;

    @Column(nullable = false)
    private double totalMarks;

    @Column(nullable = false)
    private double maxMarks = 100.0;

    @Column(nullable = false, length = 5)
    private String grade;

    public MarkRecord() {}

    public MarkRecord(Student student, Subject subject, double internalMarks, double assignmentMarks, double practicalMarks) {
        this.student = student;
        this.subject = subject;
        this.internalMarks = internalMarks;
        this.assignmentMarks = assignmentMarks;
        this.practicalMarks = practicalMarks;
        // Initialize IA-1, IA-2, IA-3 proportionally from internalMarks (out of 50 -> each IA out of 30)
        double iaVal = Math.min(30.0, Math.round((internalMarks / 50.0 * 30.0) * 10.0) / 10.0);
        this.ia1 = iaVal;
        this.ia2 = iaVal;
        this.ia3 = iaVal;
        recalculate();
    }

    public MarkRecord(Student student, Subject subject, double ia1, double ia2, double ia3, double assignmentMarks, double practicalMarks) {
        this.student = student;
        this.subject = subject;
        this.ia1 = ia1;
        this.ia2 = ia2;
        this.ia3 = ia3;
        this.assignmentMarks = assignmentMarks;
        this.practicalMarks = practicalMarks;
        recalculateFromIa();
    }

    public void recalculateFromIa() {
        this.internalMarks = Math.round(((this.ia1 + this.ia2 + this.ia3) / 90.0 * 50.0) * 10.0) / 10.0;
        recalculate();
    }

    public void recalculate() {
        this.totalMarks = Math.round((this.internalMarks + this.assignmentMarks + this.practicalMarks) * 10.0) / 10.0;
        double pct = (this.totalMarks / this.maxMarks) * 100.0;
        if (pct >= 90) this.grade = "O";
        else if (pct >= 80) this.grade = "A+";
        else if (pct >= 70) this.grade = "A";
        else if (pct >= 60) this.grade = "B+";
        else if (pct >= 50) this.grade = "B";
        else if (pct >= 40) this.grade = "C";
        else this.grade = "F";
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }
    public Subject getSubject() { return subject; }
    public void setSubject(Subject subject) { this.subject = subject; }
    public double getIa1() { return ia1; }
    public void setIa1(double ia1) { this.ia1 = ia1; }
    public double getIa2() { return ia2; }
    public void setIa2(double ia2) { this.ia2 = ia2; }
    public double getIa3() { return ia3; }
    public void setIa3(double ia3) { this.ia3 = ia3; }
    public double getInternalMarks() { return internalMarks; }
    public void setInternalMarks(double internalMarks) { this.internalMarks = internalMarks; }
    public double getAssignmentMarks() { return assignmentMarks; }
    public void setAssignmentMarks(double assignmentMarks) { this.assignmentMarks = assignmentMarks; }
    public double getPracticalMarks() { return practicalMarks; }
    public void setPracticalMarks(double practicalMarks) { this.practicalMarks = practicalMarks; }
    public double getTotalMarks() { return totalMarks; }
    public void setTotalMarks(double totalMarks) { this.totalMarks = totalMarks; }
    public double getMaxMarks() { return maxMarks; }
    public void setMaxMarks(double maxMarks) { this.maxMarks = maxMarks; }
    public String getGrade() { return grade; }
    public void setGrade(String grade) { this.grade = grade; }
}
