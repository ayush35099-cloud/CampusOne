package com.campusone.repository;

import com.campusone.model.Faculty;
import com.campusone.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface FacultyRepository extends JpaRepository<Faculty, Long> {
    Optional<Faculty> findByUser(User user);
    Optional<Faculty> findByFacultyCode(String facultyCode);
}
