package com.campusone.repository;

import com.campusone.model.TimetableEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TimetableRepository extends JpaRepository<TimetableEntry, Long> {
    List<TimetableEntry> findBySemesterAndSection(int semester, String section);
    List<TimetableEntry> findByFacultyId(Long facultyId);
    List<TimetableEntry> findByDayOfWeek(String dayOfWeek);
    List<TimetableEntry> findBySubjectId(Long subjectId);
}
