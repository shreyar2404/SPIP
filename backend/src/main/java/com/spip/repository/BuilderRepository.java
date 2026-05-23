package com.spip.repository;

import com.spip.entity.BuilderEntity;
import com.spip.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface BuilderRepository extends JpaRepository<BuilderEntity, Long> {
    Optional<BuilderEntity> findByUser(User user);
    Optional<BuilderEntity> findByUserId(Long userId);
    boolean existsByGstin(String gstin);
    boolean existsByReraId(String reraId);
}
