package com.crm.retail.modules.media.repository;

import com.crm.retail.modules.media.entity.Media;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MediaRepository extends JpaRepository<Media, String>, JpaSpecificationExecutor<Media> {
    List<Media> findAllByDeletedAtIsNull();
    org.springframework.data.domain.Page<Media> findByStatusAndCreatedAtBefore(
            com.crm.retail.modules.media.constant.MediaStatus status, 
            java.time.LocalDateTime createdAt, 
            org.springframework.data.domain.Pageable pageable);
}
