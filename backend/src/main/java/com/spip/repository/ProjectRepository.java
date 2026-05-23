package com.spip.repository;

import com.spip.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {
    List<Project> findByBuilderId(Long builderId);
    List<Project> findByCity(String city);
    List<Project> findByStatus(Project.ProjectStatus status);

    @Query("SELECT p FROM Project p WHERE p.status = 'ACTIVE' ORDER BY p.createdAt DESC")
    List<Project> findActiveProjects();

    @Query("SELECT p FROM Project p WHERE LOWER(p.city) = LOWER(:city) AND p.status = 'ACTIVE'")
    List<Project> findActiveProjectsByCity(String city);
}
