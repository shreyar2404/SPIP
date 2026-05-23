package com.spip.repository;

import com.spip.entity.LegalDetails;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface LegalDetailsRepository extends JpaRepository<LegalDetails, Long> {
    Optional<LegalDetails> findByProjectId(Long projectId);
}
