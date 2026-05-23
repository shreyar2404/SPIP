package com.spip.service;

import com.spip.entity.BuilderEntity;
import com.spip.entity.User;
import com.spip.exception.BusinessException;
import com.spip.exception.ResourceNotFoundException;
import com.spip.repository.BuilderRepository;
import com.spip.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

/**
 * Builder Service - manages builder registration and KYC
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class BuilderService {

    private final BuilderRepository builderRepository;
    private final UserRepository userRepository;

    @org.springframework.beans.factory.annotation.Value("${file.upload.dir}")
    private String uploadDir;

    /**
     * Register builder profile (user must have BUILDER role)
     */
    @Transactional
    public BuilderEntity registerBuilder(String email, BuilderEntity builderData) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (user.getRole() != User.Role.BUILDER) {
            throw new BusinessException("Only users with BUILDER role can register as builders");
        }

        if (builderRepository.findByUser(user).isPresent()) {
            throw new BusinessException("Builder profile already exists");
        }

        builderData.setUser(user);
        builderData.setKycStatus(BuilderEntity.KycStatus.PENDING);
        return builderRepository.save(builderData);
    }

    /**
     * Upload KYC document
     */
    @Transactional
    public BuilderEntity uploadKycDocument(Long builderId, MultipartFile file) throws IOException {
        BuilderEntity builder = getBuilderById(builderId);

        String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path uploadPath = Paths.get(uploadDir, "kyc");
        Files.createDirectories(uploadPath);
        Files.copy(file.getInputStream(), uploadPath.resolve(filename));

        builder.setKycDocumentPath("kyc/" + filename);
        builder.setKycStatus(BuilderEntity.KycStatus.UNDER_REVIEW);
        return builderRepository.save(builder);
    }

    /**
     * Admin approves/rejects KYC
     */
    @Transactional
    public BuilderEntity updateKycStatus(Long builderId, BuilderEntity.KycStatus status) {
        BuilderEntity builder = getBuilderById(builderId);
        builder.setKycStatus(status);
        if (status == BuilderEntity.KycStatus.APPROVED) {
            builder.setIsVerified(true);
        }
        return builderRepository.save(builder);
    }

    @Transactional(readOnly = true)
    public BuilderEntity getBuilderByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return builderRepository.findByUser(user)
                .orElseThrow(() -> new ResourceNotFoundException("Builder profile not found"));
    }

    @Transactional(readOnly = true)
    public BuilderEntity getBuilderById(Long id) {
        return builderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Builder", id));
    }

    @Transactional(readOnly = true)
    public List<BuilderEntity> getAllBuilders() {
        return builderRepository.findAll();
    }
}
