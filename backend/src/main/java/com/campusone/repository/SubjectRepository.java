package com.campusone.repository;

import com.campusone.model.Subject;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface SubjectRepository extends JpaRepository<Subject, Long> {
    Optional<Subject> findByCode(String code);
    List<Subject> findByFacultyId(Long facultyId);
    List<Subject> findByDepartmentId(Long departmentId);
    List<Subject> findBySemesterAndDepartmentId(int semester, Long departmentId);
}
