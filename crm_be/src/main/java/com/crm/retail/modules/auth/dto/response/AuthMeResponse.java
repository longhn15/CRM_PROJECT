package com.crm.retail.modules.auth.dto.response;

import lombok.*;
import lombok.experimental.FieldDefaults;

import java.util.Set;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class AuthMeResponse {
    String id;
    String username;
    String email;
    Set<String> roles;
    Set<String> permissions;
}
