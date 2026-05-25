package com.crm.retail.security;

import com.crm.retail.modules.iam.service.UserPermissionService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.security.test.context.support.WithMockUser;

import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.MOCK)
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ProtectedEndpointsSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private UserPermissionService userPermissionService;

    @Test
    @WithMockUser(authorities = {"USER:READ"})
    void getUserPermissions_deniedWithoutUserPermissionRead() throws Exception {
        mockMvc.perform(get("/api/v1/users/{userId}/permissions", "user-1")
                        .param("keyword", "test")
                        .param("moduleFilter", "IAM"))
                .andExpect(status().isForbidden());

        verify(userPermissionService, never()).getUserPermissionOverview(org.mockito.ArgumentMatchers.anyString(), org.mockito.ArgumentMatchers.anyString(), org.mockito.ArgumentMatchers.anyString());
    }
}