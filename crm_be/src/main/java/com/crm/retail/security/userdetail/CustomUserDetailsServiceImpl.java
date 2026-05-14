package com.crm.retail.security.userdetail;

import com.crm.retail.modules.iam.constant.OverrideType;
import com.crm.retail.modules.iam.constant.RoleStatus;
import com.crm.retail.modules.iam.entity.RolePermission;
import com.crm.retail.modules.iam.entity.UserPermission;
import com.crm.retail.modules.iam.entity.UserRole;
import com.crm.retail.modules.user.entity.User;
import com.crm.retail.modules.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CustomUserDetailsServiceImpl implements CustomUserDetailsService {

    private final UserRepository userRepository;

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepository.findByUsernameWithPermissions(username)
                .orElseThrow(() -> new UsernameNotFoundException("User not found with username: " + username));

        Set<UserRole> userRoles = user.getUserRoles() != null ? user.getUserRoles() : new HashSet<>();
        List<UserRole> activeUserRoles = userRoles.stream()
                .filter(ur -> ur.getRole().getStatus() == RoleStatus.ACTIVE && ur.getRole().getDeletedAt() == null)
                .collect(Collectors.toList());

        Set<String> authoritiesSet = new HashSet<>();

        // Bước 1: Lấy hết permissions từ các role mà user có
        for (UserRole ur : activeUserRoles) {
            Set<RolePermission> rolePermissions = ur.getRole().getRolePermissions();
            if (rolePermissions != null) {
                for (RolePermission rp : rolePermissions) {
                    if (rp.getPermission() != null && rp.getPermission().getDeletedAt() == null) {
                        authoritiesSet.add(rp.getPermission().getCode());
                    }
                }
            }
        }

        // Bước 2: Apply override từ user_permissions
        Set<UserPermission> userPermissions = user.getUserPermissions() != null ? user.getUserPermissions() : new HashSet<>();
        for (UserPermission up : userPermissions) {
            if (up.getPermission() != null && up.getPermission().getDeletedAt() == null) {
                if (up.getOverrideType() == OverrideType.ALLOW) {
                    authoritiesSet.add(up.getPermission().getCode());
                } else if (up.getOverrideType() == OverrideType.DENY) {
                    authoritiesSet.remove(up.getPermission().getCode());
                }
                // INHERIT: không làm gì, giữ nguyên quyền từ vai trò
            }
        }

        // Bước 3: Build GrantedAuthority list và thêm ROLE_
        List<GrantedAuthority> authorities = new ArrayList<>();
        for (String perm : authoritiesSet) {
            authorities.add(new SimpleGrantedAuthority(perm));
        }

        for (UserRole ur : activeUserRoles) {
            authorities.add(new SimpleGrantedAuthority("ROLE_" + ur.getRole().getCode()));
        }
        return new CustomUserDetails(user, authorities);
    }
}
