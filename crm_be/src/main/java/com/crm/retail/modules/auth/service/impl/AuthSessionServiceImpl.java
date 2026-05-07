package com.crm.retail.modules.auth.service.impl;

import com.crm.retail.modules.auth.repository.AuthSessionRepository;
import com.crm.retail.modules.auth.service.AuthSessionService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.ZoneOffset;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthSessionServiceImpl implements AuthSessionService {

    private final AuthSessionRepository authSessionRepository;

    @Override
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void revokeFamily(String tokenFamily) {
        log.warn("Revoking all sessions in token family: {}", tokenFamily);
        int updatedCount = authSessionRepository.revokeByTokenFamily(tokenFamily, LocalDateTime.now(ZoneOffset.UTC));
        log.info("Successfully revoked {} active sessions in family: {}", updatedCount, tokenFamily);
    }
}
