package com.crm.retail.modules.role.service.impl;

import com.crm.retail.modules.role.dto.PermissionResponse;
import com.crm.retail.modules.role.dto.RoleResponse;
import com.crm.retail.modules.role.entity.Role;
import com.crm.retail.modules.role.mapper.RoleMapper;
import com.crm.retail.modules.role.repository.PermissionRepository;
import com.crm.retail.modules.role.repository.RoleRepository;
import com.crm.retail.modules.role.service.RoleService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class RoleServiceImpl implements RoleService {

    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final RoleMapper roleMapper;

    @Override
    @Transactional(readOnly = true)
    public List<RoleResponse> getAllRoles() {
        return roleRepository.findAll().stream()
                .map(roleMapper::toRoleResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<PermissionResponse> getAllPermissions() {
        return permissionRepository.findAllByOrderByCodeAsc().stream()
                .map(roleMapper::toPermissionResponse)
                .collect(Collectors.toList());
    }
}
