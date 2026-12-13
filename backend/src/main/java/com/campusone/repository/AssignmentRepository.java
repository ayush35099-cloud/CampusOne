package com.campusone.repository;

import com.campusone.model.Assignment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    List<Assignment> findBySemesterAndSection(int semester, String section);
    List<Assignment> findByFacultyId(Long facultyId);
}
