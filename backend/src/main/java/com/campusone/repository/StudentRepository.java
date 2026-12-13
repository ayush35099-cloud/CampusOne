package com.campusone.repository;

import com.campusone.model.Student;
import com.campusone.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {
    Optional<Student> findByUser(User user);
    Optional<Student> findByUsn(String usn);
    List<Student> findByDepartmentId(Long departmentId);
    List<Student> findBySemesterAndSection(int semester, String section);
}
