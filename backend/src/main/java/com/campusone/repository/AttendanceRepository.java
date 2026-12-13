package com.campusone.repository;

import com.campusone.model.AttendanceRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface AttendanceRepository extends JpaRepository<AttendanceRecord, Long> {
    List<AttendanceRecord> findByStudentId(Long studentId);
    List<AttendanceRecord> findByStudentIdOrderByDateDesc(Long studentId);
    List<AttendanceRecord> findBySubjectId(Long subjectId);
    List<AttendanceRecord> findBySubjectIdAndDate(Long subjectId, LocalDate date);
    List<AttendanceRecord> findBySubjectIdOrderByDateDesc(Long subjectId);
    Optional<AttendanceRecord> findByStudentIdAndSubjectIdAndDate(Long studentId, Long subjectId, LocalDate date);
    void deleteByStudentId(Long studentId);
}
