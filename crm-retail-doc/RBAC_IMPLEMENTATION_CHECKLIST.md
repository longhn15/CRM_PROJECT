# ENTERPRISE RBAC CRM RETAIL SYSTEM — IMPLEMENTATION CHECKLIST

**Version:** 2.0 | **Status:** Production Roadmap | **Date:** May 2026

---

## EXECUTIVE SUMMARY

This checklist defines the complete implementation path for a production-grade RBAC (Role-Based Access Control) system within a CRM Retail enterprise architecture. It spans backend API implementation, frontend integration, security hardening, and operational readiness.

**System Architecture:**
- **Frontend:** React 18 + TypeScript + TailwindCSS
- **Backend:** Spring Boot 3.x + Spring Security + JWT
- **Database:** MySQL 8.x + Flyway Migrations
- **Pattern:** Clean Architecture + Modular Monolith + RBAC

---

## PHASE 1: BACKEND FOUNDATION & API CONTRACTS

### 1.1 Backend Implementation Tasks

#### Domain Layer (Entity & Value Objects)
- [ ] **Complete all RBAC entities**
  - [ ] Role entity with status (ACTIVE/INACTIVE)
  - [ ] Permission entity with code uniqueness
  - [ ] Module entity (logical grouping)
  - [ ] Resource entity (business object type)
  - [ ] Action entity (CRUD operations)
  - [ ] RolePermission (join table with assignment timestamp)
  - [ ] UserRole (join table with assignment context)
  - [ ] UserPermission (override table for granular control)

- [ ] **Add audit entities**
  - [ ] AuditLog entity (who did what, when, where)
  - [ ] AuditTrail entity (track permission changes)

- [ ] **Add state and metadata**
  - [ ] Add `isDefault` flag to Role (system roles)
  - [ ] Add `description` field to all master data
  - [ ] Add `isSystemManaged` flag to prevent accidental deletion

- [ ] **Implement entity constraints**
  - [ ] Unique constraint: `roles.code` per organization
  - [ ] Unique constraint: `permissions.code` (globally)
  - [ ] Unique constraint: `modules.name`
  - [ ] Composite unique: `(resource_id, action_id)` for combinations
  - [ ] Foreign key cascading rules (soft delete pattern)

#### Repository Layer (Data Access)
- [ ] **RoleRepository enhancements**
  - [ ] `findByCodeAndOrganizationId()`
  - [ ] `findAllActiveRoles(Pageable)`
  - [ ] `findRolesWithPermissions()` (eager load to avoid N+1)
  - [ ] `countPermissionsByRole(roleId)`
  - [ ] `existsByCodeAndOrganizationId()`

- [ ] **PermissionRepository enhancements**
  - [ ] `findByCode()`
  - [ ] `findAllByModuleId()`
  - [ ] `findAllByResourceId()`
  - [ ] `findAllByActionId()`
  - [ ] `findPermissionHierarchy()` (module → resource → action)

- [ ] **RolePermissionRepository**
  - [ ] `findByRoleId()` with full permission details
  - [ ] `deleteByRoleIdAndPermissionId()`
  - [ ] `findAssignmentHistory(roleId, LocalDateTime fromDate)`

- [ ] **UserPermissionRepository**
  - [ ] `findByUserIdAndResourceAndAction()`
  - [ ] `findOverridesByUserId()`
  - [ ] `findEffectivePermissions(userId, resourceType)`

- [ ] **AuditLogRepository**
  - [ ] `findByUserIdAndDateRange()`
  - [ ] `findByResourceTypeAndAction()`
  - [ ] `findByEntityIdAndEntityType()`

- [ ] **Use @EntityGraph to prevent N+1 queries**
  - [ ] Define graphs for Role + Permissions + UserRoles
  - [ ] Apply in repository methods for read operations

#### Service Layer (Business Logic)
- [ ] **RoleService interface & implementation**
  - [ ] `createRole(CreateRoleRequest)` → validates code uniqueness, returns RoleResponse
  - [ ] `updateRole(roleId, UpdateRoleRequest)` → prevent system role updates
  - [ ] `deleteRole(roleId)` → check if role has active users before deletion
  - [ ] `getRoleById(roleId)` → include permission matrix
  - [ ] `getAllRoles(Pageable)` → filterable by status
  - [ ] `assignPermissionsToRole(roleId, List<permissionIds>)` → batch operation
  - [ ] `removePermissionFromRole(roleId, permissionId)` → with audit logging
  - [ ] `duplicateRole(sourceRoleId, newRoleName)` → copy permissions from existing role
  - [ ] `getRoleHierarchy()` → tree structure for UI

- [ ] **PermissionService interface & implementation**
  - [ ] `getPermissionsByModule(moduleId)` → grouped by resource/action
  - [ ] `getPermissionMatrix()` → full hierarchy (Module > Resource > Action)
  - [ ] `createPermission(CreatePermissionRequest)` → code validation
  - [ ] `getPermissionsForUser(userId)` → merged role + override permissions
  - [ ] `resolveEffectivePermission(userId, permission)` → ALLOW/DENY/INHERIT logic

- [ ] **UserPermissionService interface & implementation**
  - [ ] `overridePermission(userId, permissionId, OverrideType)` → ALLOW/DENY/INHERIT
  - [ ] `bulkOverridePermissions(userId, List<overrides>)` → batch operation
  - [ ] `removeOverride(userId, permissionId)` → revert to inherited
  - [ ] `getOverridesForUser(userId)` → all current overrides
  - [ ] `getInheritedPermissionsForUser(userId)` → from all assigned roles
  - [ ] `resolveEffectivePermissions(userId)` → calculated final permission set

- [ ] **RolePermissionService interface & implementation**
  - [ ] `assignPermissionsToRole(roleId, permissionIds)` → transaction-safe
  - [ ] `getPermissionsForRole(roleId)` → with assignment metadata
  - [ ] `removePermissionsFromRole(roleId, permissionIds)` → audit log changes
  - [ ] `validatePermissionAssignment(roleId, permissionId)` → business rules

- [ ] **PermissionResolver (Core business logic)**
  - [ ] Implement permission resolution algorithm:
    ```
    EffectivePermission resolve(userId, resourceType, actionType):
      1. Check direct UserPermission override
         - If ALLOW/DENY → return immediately
         - If INHERIT → continue to step 2
      2. Collect permissions from all UserRoles
         - For each role assigned to user:
           - Get all RolePermissions
           - If any permission matches resource + action:
             - Collect as "granted"
      3. Check if any role has the permission
         - If yes → GRANTED
         - If no → DENIED
    ```
  - [ ] Handle permission hierarchy traversal
  - [ ] Cache resolution results (with TTL)
  - [ ] Implement permission-based checks (not role-based)

- [ ] **AuditLogService interface & implementation**
  - [ ] `logPermissionChange(userId, changeType, details)` → automatic
  - [ ] `logRoleAssignment(userId, roleId, action)` → automatic
  - [ ] `getAuditLog(filters)` → queryable by entity, user, date range
  - [ ] `logApiAccess(userId, endpoint, statusCode)` → optional detailed logging

#### Exception & Validation
- [ ] **Extend ErrorCode enum** (in common/exception/ErrorCode.java)
  - [ ] Add IAM-specific error codes:
    ```
    IAM_001: Role not found
    IAM_002: Role code already exists
    IAM_003: Permission not found
    IAM_004: Cannot assign system role
    IAM_005: Invalid permission hierarchy
    IAM_006: User has active assignments (cannot delete)
    IAM_007: Permission already assigned
    IAM_008: Override not allowed for this permission
    ```

- [ ] **Create custom exceptions**
  - [ ] `RoleManagementException` extends `AppException`
  - [ ] `PermissionException` extends `AppException`
  - [ ] `AccessControlException` extends `AppException`

- [ ] **Implement bean validation**
  - [ ] `CreateRoleRequest` with @Valid annotations
  - [ ] `UpdateRoleRequest` with @Valid annotations
  - [ ] `PermissionOverrideRequest` with validation
  - [ ] Custom validator for role code format (e.g., `^[A-Z_]{3,20}$`)

### 1.2 RESTful API Checklist

#### API Design Principles
- [ ] **Consistency:**
  - [ ] All endpoints use `/api/v1/` prefix
  - [ ] All responses follow standard format (ApiSuccessResponse / ApiErrorResponse)
  - [ ] All timestamps in ISO-8601 format (UTC)
  - [ ] All IDs are UUIDs (CHAR(36))

- [ ] **Pagination & Filtering:**
  - [ ] Implement `PageRequest` for all list endpoints
  - [ ] Support: `page`, `size`, `sort`, `sortDirection`
  - [ ] Default page size: 20 (configurable)
  - [ ] Maximum page size: 100

- [ ] **Security:**
  - [ ] All endpoints protected by JWT except `/auth/login`, `/auth/refresh`
  - [ ] Use `@PreAuthorize` with permission expressions
  - [ ] Return 403 Forbidden for permission denied
  - [ ] Return 401 Unauthorized for token expired

#### Role Management Endpoints
- [ ] **GET /api/v1/roles**
  - [ ] Query params: `page`, `size`, `sort`, `status` (filter by ACTIVE/INACTIVE)
  - [ ] Response: `Page<RoleResponse>` with permission count
  - [ ] Requires: `iam.role.view` permission
  - [ ] Caching: 5 minutes

- [ ] **GET /api/v1/roles/{roleId}**
  - [ ] Response: `RoleResponse` with full permission matrix
  - [ ] Include `isSystemManaged`, `isDefault`, `createdAt`, `updatedAt`
  - [ ] Requires: `iam.role.view` permission

- [ ] **POST /api/v1/roles**
  - [ ] Request: `CreateRoleRequest { code, name, description, organizationId }`
  - [ ] Validation: code uniqueness, length constraints
  - [ ] Response: `RoleResponse` (HTTP 201 Created)
  - [ ] Requires: `iam.role.create` permission
  - [ ] Audit log: who created role

- [ ] **PUT /api/v1/roles/{roleId}**
  - [ ] Request: `UpdateRoleRequest { name, description, status }`
  - [ ] Prevent modification of system-managed roles
  - [ ] Response: `RoleResponse` (HTTP 200 OK)
  - [ ] Requires: `iam.role.update` permission
  - [ ] Audit log: what changed

- [ ] **DELETE /api/v1/roles/{roleId}**
  - [ ] Check if role has active user assignments → return 409 Conflict if exists
  - [ ] Perform soft delete (if applicable) or hard delete
  - [ ] Response: HTTP 204 No Content
  - [ ] Requires: `iam.role.delete` permission
  - [ ] Audit log: who deleted, when

- [ ] **POST /api/v1/roles/{roleId}/duplicate**
  - [ ] Request: `DuplicateRoleRequest { newRoleName, newRoleCode }`
  - [ ] Copy all permissions from source role
  - [ ] Response: `RoleResponse` with new ID
  - [ ] Requires: `iam.role.create` permission

#### Permission Management Endpoints
- [ ] **GET /api/v1/permissions**
  - [ ] Query params: `page`, `size`, `moduleId`, `resourceId`, `actionId`
  - [ ] Response: `Page<PermissionResponse>`
  - [ ] Requires: `iam.permission.view` permission

- [ ] **GET /api/v1/permissions/matrix**
  - [ ] Response: Hierarchical structure:
    ```json
    [
      {
        "moduleId": "uuid",
        "moduleName": "ORDER_MANAGEMENT",
        "resources": [
          {
            "resourceId": "uuid",
            "resourceName": "ORDER",
            "actions": [
              { "actionId": "uuid", "actionName": "VIEW", "permissionCode": "order.view" },
              { "actionId": "uuid", "actionName": "CREATE", "permissionCode": "order.create" }
            ]
          }
        ]
      }
    ]
    ```
  - [ ] Requires: `iam.permission.view` permission
  - [ ] Caching: 15 minutes

- [ ] **GET /api/v1/permissions/{permissionId}**
  - [ ] Response: `PermissionResponse` with usage count
  - [ ] Requires: `iam.permission.view` permission

- [ ] **POST /api/v1/permissions**
  - [ ] Request: `CreatePermissionRequest { moduleId, resourceId, actionId, code, description }`
  - [ ] Response: `PermissionResponse` (HTTP 201 Created)
  - [ ] Requires: `iam.permission.create` permission (admin only)

#### Role-Permission Assignment Endpoints
- [ ] **POST /api/v1/roles/{roleId}/permissions**
  - [ ] Request: `{ permissionIds: [uuid, uuid, ...] }`
  - [ ] Bulk assign permissions to role
  - [ ] Response: `RoleResponse` with updated permissions
  - [ ] Requires: `iam.role.permission.assign` permission
  - [ ] Transaction: all-or-nothing
  - [ ] Audit log: permissions assigned

- [ ] **DELETE /api/v1/roles/{roleId}/permissions/{permissionId}**
  - [ ] Remove single permission from role
  - [ ] Response: HTTP 204 No Content
  - [ ] Requires: `iam.role.permission.remove` permission
  - [ ] Audit log: permission removed

- [ ] **GET /api/v1/roles/{roleId}/permissions**
  - [ ] Get all permissions assigned to role
  - [ ] Query params: `page`, `size`, `moduleId` (filter by module)
  - [ ] Response: `Page<PermissionResponse>` with assignment timestamp
  - [ ] Requires: `iam.role.view` permission

#### User Permission Override Endpoints
- [ ] **GET /api/v1/users/{userId}/permissions**
  - [ ] Query params: `includeInherited` (true/false), `resourceType`, `actionType`
  - [ ] Response: `UserPermissionsResponse`:
    ```json
    {
      "userId": "uuid",
      "inheritedPermissions": [ { "code": "order.view", "source": "ROLE_MANAGER" } ],
      "overriddenPermissions": [
        { "code": "order.delete", "overrideType": "DENY", "reason": "Policy restriction" }
      ],
      "effectivePermissions": [ "order.view", "order.create", ... ]
    }
    ```
  - [ ] Requires: `iam.user.permission.view` permission
  - [ ] Caching: 2 minutes per user

- [ ] **POST /api/v1/users/{userId}/permissions/{permissionId}/override**
  - [ ] Request: `{ overrideType: "ALLOW" | "DENY" | "INHERIT", reason: string }`
  - [ ] Response: `UserPermissionOverrideResponse` (HTTP 201 Created)
  - [ ] Requires: `iam.user.permission.override` permission
  - [ ] Audit log: override reason, who made change
  - [ ] Invalidate user permission cache

- [ ] **DELETE /api/v1/users/{userId}/permissions/{permissionId}/override**
  - [ ] Remove override, revert to inherited permission
  - [ ] Response: HTTP 204 No Content
  - [ ] Requires: `iam.user.permission.override` permission
  - [ ] Audit log: override removed
  - [ ] Invalidate user permission cache

- [ ] **PUT /api/v1/users/{userId}/permissions/bulk-override**
  - [ ] Request: Batch override operations
    ```json
    {
      "overrides": [
        { "permissionId": "uuid", "overrideType": "DENY", "reason": "..." },
        { "permissionId": "uuid", "overrideType": "ALLOW", "reason": "..." }
      ]
    }
    ```
  - [ ] Response: `UserPermissionsResponse` with all changes applied
  - [ ] Requires: `iam.user.permission.override` permission
  - [ ] Transaction: all-or-nothing
  - [ ] Audit log: all changes logged

#### User-Role Assignment Endpoints
- [ ] **GET /api/v1/users/{userId}/roles**
  - [ ] Response: `UserRolesResponse` with assignment metadata
  - [ ] Requires: `iam.user.role.view` permission

- [ ] **POST /api/v1/users/{userId}/roles/{roleId}**
  - [ ] Assign role to user
  - [ ] Request: `{ effectiveFrom: DateTime, effectiveTo: DateTime (optional) }`
  - [ ] Response: `UserRoleResponse` (HTTP 201 Created)
  - [ ] Requires: `iam.user.role.assign` permission
  - [ ] Audit log: role assigned

- [ ] **DELETE /api/v1/users/{userId}/roles/{roleId}**
  - [ ] Remove role from user
  - [ ] Response: HTTP 204 No Content
  - [ ] Requires: `iam.user.role.remove` permission
  - [ ] Audit log: role removed

#### Permission Resolution Endpoints (Utility)
- [ ] **POST /api/v1/permissions/resolve**
  - [ ] Evaluate if user has specific permission
  - [ ] Request: `{ userId: uuid, resourceType: string, actionType: string }`
  - [ ] Response: `{ userId, permission, hasAccess: boolean, source: "ROLE" | "OVERRIDE" }`
  - [ ] Requires: `iam.permission.resolve` permission (admin/system only)
  - [ ] Useful for debugging permission issues

- [ ] **GET /api/v1/users/{userId}/effective-permissions**
  - [ ] Compute final permission set considering roles + overrides
  - [ ] Response: `List<EffectivePermissionResponse>`
  - [ ] Requires: `iam.user.permission.view` permission

#### Audit Log Endpoints
- [ ] **GET /api/v1/audit-logs**
  - [ ] Query params: `page`, `size`, `userId`, `entityType`, `action`, `dateFrom`, `dateTo`, `sort`
  - [ ] Response: `Page<AuditLogResponse>`
  - [ ] Requires: `iam.audit.view` permission
  - [ ] Default sort: descending by timestamp

- [ ] **GET /api/v1/audit-logs/{logId}**
  - [ ] Response: Full audit log entry with details
  - [ ] Requires: `iam.audit.view` permission

#### API Documentation
- [ ] Generate OpenAPI/Swagger documentation
- [ ] Document all error codes and scenarios
- [ ] Include request/response examples
- [ ] Mark endpoints with required permissions
- [ ] Publish to `/api-docs` endpoint

### 1.3 DTO Checklist

#### Request DTOs (API Input)
- [ ] **CreateRoleRequest**
  - [ ] `code: String` (@NotBlank, @Pattern for valid code format)
  - [ ] `name: String` (@NotBlank, max 100 chars)
  - [ ] `description: String` (optional, max 500 chars)
  - [ ] `organizationId: String` (optional, defaults to current user's org)

- [ ] **UpdateRoleRequest**
  - [ ] `name: String` (@NotBlank, max 100 chars)
  - [ ] `description: String` (optional, max 500 chars)
  - [ ] `status: RoleStatus` (ACTIVE/INACTIVE)

- [ ] **AssignPermissionsRequest**
  - [ ] `permissionIds: List<String>` (@NotEmpty)
  - [ ] Validate all IDs exist before processing

- [ ] **PermissionOverrideRequest**
  - [ ] `permissionId: String` (@NotBlank)
  - [ ] `overrideType: OverrideType` (ALLOW/DENY/INHERIT)
  - [ ] `reason: String` (optional but recommended, max 200 chars)
  - [ ] `effectiveFrom: LocalDateTime` (optional)
  - [ ] `effectiveTo: LocalDateTime` (optional)

- [ ] **BulkPermissionOverrideRequest**
  - [ ] `overrides: List<PermissionOverrideRequest>`
  - [ ] Validate all permission IDs before batch processing

- [ ] **CreatePermissionRequest** (admin endpoint)
  - [ ] `moduleId: String`
  - [ ] `resourceId: String`
  - [ ] `actionId: String`
  - [ ] `code: String` (@Pattern: `^[a-z_]+\.[a-z_]+$`)
  - [ ] `description: String` (optional)

- [ ] **DuplicateRoleRequest**
  - [ ] `newRoleName: String` (@NotBlank)
  - [ ] `newRoleCode: String` (@NotBlank)
  - [ ] Copy all permissions from source

- [ ] **AssignUserRoleRequest**
  - [ ] `roleId: String` (@NotBlank)
  - [ ] `effectiveFrom: LocalDateTime` (optional, defaults to now)
  - [ ] `effectiveTo: LocalDateTime` (optional, for time-bound assignments)

#### Response DTOs (API Output)
- [ ] **RoleResponse**
  - [ ] `id: String`
  - [ ] `code: String`
  - [ ] `name: String`
  - [ ] `description: String`
  - [ ] `status: RoleStatus`
  - [ ] `isSystemManaged: Boolean`
  - [ ] `isDefault: Boolean`
  - [ ] `permissionCount: Integer`
  - [ ] `userCount: Integer`
  - [ ] `permissions: List<PermissionResponse>` (optional, if requested)
  - [ ] `createdAt: LocalDateTime`
  - [ ] `updatedAt: LocalDateTime`

- [ ] **PermissionResponse**
  - [ ] `id: String`
  - [ ] `code: String` (e.g., "order.view")
  - [ ] `module: ModuleResponse` (nested)
  - [ ] `resource: ResourceResponse` (nested)
  - [ ] `action: ActionResponse` (nested)
  - [ ] `description: String`

- [ ] **ModuleResponse**
  - [ ] `id: String`
  - [ ] `name: String`
  - [ ] `description: String`

- [ ] **ResourceResponse**
  - [ ] `id: String`
  - [ ] `name: String`
  - [ ] `module: ModuleResponse`

- [ ] **ActionResponse**
  - [ ] `id: String`
  - [ ] `name: String`
  - [ ] `description: String`

- [ ] **UserPermissionsResponse**
  - [ ] `userId: String`
  - [ ] `inheritedPermissions: List<PermissionSourceResponse>`
  - [ ] `overriddenPermissions: List<PermissionOverrideResponse>`
  - [ ] `effectivePermissions: List<String>` (permission codes)

- [ ] **PermissionOverrideResponse**
  - [ ] `id: String`
  - [ ] `userId: String`
  - [ ] `permission: PermissionResponse`
  - [ ] `overrideType: OverrideType` (ALLOW/DENY/INHERIT)
  - [ ] `reason: String`
  - [ ] `effectiveFrom: LocalDateTime`
  - [ ] `effectiveTo: LocalDateTime`
  - [ ] `createdAt: LocalDateTime`
  - [ ] `createdBy: String` (user who made override)

- [ ] **UserRoleResponse**
  - [ ] `id: String`
  - [ ] `userId: String`
  - [ ] `role: RoleResponse`
  - [ ] `effectiveFrom: LocalDateTime`
  - [ ] `effectiveTo: LocalDateTime`
  - [ ] `isActive: Boolean` (computed: now between effective dates)
  - [ ] `assignedAt: LocalDateTime`
  - [ ] `assignedBy: String`

- [ ] **AuditLogResponse**
  - [ ] `id: String`
  - [ ] `userId: String`
  - [ ] `userName: String`
  - [ ] `action: String`
  - [ ] `entityType: String`
  - [ ] `entityId: String`
  - [ ] `oldValue: String` (JSON)
  - [ ] `newValue: String` (JSON)
  - [ ] `reason: String` (optional)
  - [ ] `timestamp: LocalDateTime`
  - [ ] `ipAddress: String` (optional)

- [ ] **EffectivePermissionResponse**
  - [ ] `permission: PermissionResponse`
  - [ ] `hasAccess: Boolean`
  - [ ] `source: String` (ROLE_NAME or "OVERRIDE_ALLOW")

#### Mapper Classes
- [ ] **RoleMapper**
  - [ ] `toResponse(Role)` → RoleResponse
  - [ ] `toResponseWithPermissions(Role)` → RoleResponse with full permission list
  - [ ] `fromCreateRequest(CreateRoleRequest)` → Role entity

- [ ] **PermissionMapper**
  - [ ] `toResponse(Permission)` → PermissionResponse with hierarchy

- [ ] **UserPermissionMapper**
  - [ ] `toResponse(UserPermission)` → UserPermissionsResponse

- [ ] **AuditLogMapper**
  - [ ] `toResponse(AuditLog)` → AuditLogResponse

### 1.4 Service Layer Checklist

#### Core Business Logic Services
- [ ] **PermissionEvaluationService** (Key component)
  - [ ] `evaluatePermission(userId, resourceType, actionType): boolean`
  - [ ] `evaluatePermissions(userId, List<PermissionRequest>): Map<String, boolean>`
  - [ ] `getEffectivePermissions(userId): Set<String>`
  - [ ] Cache results with TTL (2-5 minutes)
  - [ ] Handle permission inheritance correctly

- [ ] **RoleManagementService**
  - [ ] CRUD operations with business rule enforcement
  - [ ] Validate role code uniqueness within organization
  - [ ] Prevent deletion of roles with active assignments
  - [ ] Support role status lifecycle (ACTIVE → INACTIVE → ACTIVE)

- [ ] **PermissionAssignmentService**
  - [ ] Bulk assign permissions to roles (transactional)
  - [ ] Remove permissions with impact analysis
  - [ ] Support conditional assignment (time-bound)

- [ ] **UserOverrideManagementService**
  - [ ] Apply overrides with validation
  - [ ] Resolve final permission state (role + override)
  - [ ] Audit all override changes

- [ ] **PermissionCacheService**
  - [ ] Cache effective permissions per user
  - [ ] Invalidate cache on role/permission/override changes
  - [ ] Support cache warming for critical users

- [ ] **AuditLogService**
  - [ ] Automatic logging of all IAM changes
  - [ ] Query audit logs with filters
  - [ ] Archive old logs (retention policy)

#### Transaction Management
- [ ] All mutation operations are transactional (@Transactional)
- [ ] Batch operations use transaction boundaries
- [ ] Rollback on validation failure
- [ ] Isolation level: SERIALIZABLE for permission changes

---

## PHASE 2: SPRING SECURITY & AUTHENTICATION HARDENING

### 2.1 Spring Security Checklist

#### SecurityConfig Enhancements
- [ ] **JWT Filter Integration**
  - [ ] Extend `OncePerRequestFilter` for JWT validation
  - [ ] Extract token from `Authorization: Bearer {token}` header
  - [ ] Skip filter for public endpoints (`/auth/login`, `/auth/refresh`, `/health`)
  - [ ] Set SecurityContext with UserDetails on successful validation
  - [ ] Return 401 Unauthorized if token invalid/expired

- [ ] **CORS Configuration**
  - [ ] Allow specific origins (frontend URLs)
  - [ ] Allow methods: GET, POST, PUT, DELETE, OPTIONS
  - [ ] Allow headers: Content-Type, Authorization
  - [ ] Allow credentials: true (for cookies)
  - [ ] Preflight cache: 1 hour

- [ ] **HttpSecurity Configuration**
  - [ ] Configure SecurityFilterChain
  - [ ] Require HTTPS in production (via `requiresSecure()`)
  - [ ] Set CSP (Content Security Policy) header
  - [ ] Enable CSRF protection (or disable for stateless APIs with proper justification)
  - [ ] Set X-Frame-Options: DENY (prevent clickjacking)
  - [ ] Set X-Content-Type-Options: nosniff

- [ ] **Exception Handling**
  - [ ] Custom AuthenticationEntryPoint for 401 responses
  - [ ] Custom AccessDeniedHandler for 403 responses
  - [ ] Return standard ApiErrorResponse format

- [ ] **Authorization Configuration**
  - [ ] Implement custom permission evaluator for @PreAuthorize
  - [ ] Support permission code expressions: `hasPermission('order.view')`
  - [ ] Cache permission checks (per request scope)

#### JWT Token Management
- [ ] **AccessToken (Short-lived, in-memory)**
  - [ ] Expiration: 15 minutes
  - [ ] Claims: subject (username), roles, permissions (optional)
  - [ ] Stored in memory by frontend
  - [ ] Sent in Authorization header

- [ ] **RefreshToken (Long-lived, in HttpOnly cookie)**
  - [ ] Expiration: 7 days
  - [ ] Stored in HttpOnly, Secure, SameSite=Strict cookie
  - [ ] Not accessible via JavaScript
  - [ ] Can only be sent by browser automatically

- [ ] **Token Refresh Flow**
  - [ ] POST /api/v1/auth/refresh
  - [ ] Browser sends refresh token via cookie
  - [ ] Backend validates refresh token
  - [ ] Return new access token
  - [ ] Prevent refresh token reuse (revoke old token)

- [ ] **Token Revocation**
  - [ ] Store revoked tokens in `revoked_access_tokens` table
  - [ ] Check revocation status before accepting token
  - [ ] Cleanup old revoked tokens (older than token expiration time)

#### Custom UserDetailsService
- [ ] **Load user from database**
  - [ ] Fetch User entity by username/email
  - [ ] Return UserDetails with authorities
  - [ ] Include all roles and computed permissions (optional for performance)

- [ ] **Authorities Mapping**
  - [ ] Map roles to GrantedAuthority (prefix: `ROLE_`)
  - [ ] Map permissions to GrantedAuthority (prefix: `PERM_`)
  - [ ] Include override permissions

### 2.2 Authorization & Permission Evaluation

#### @PreAuthorize Expressions
- [ ] **Role-based checks** (use only for fallback)
  - [ ] `@PreAuthorize("hasRole('ADMIN')")`
  - [ ] Avoid where possible, use permission-based instead

- [ ] **Permission-based checks** (preferred)
  - [ ] `@PreAuthorize("hasPermission(#userId, 'iam.user.view')")`
  - [ ] `@PreAuthorize("hasPermission('iam.role.create')")`
  - [ ] Support both string literal and expression

- [ ] **SpEL Expressions with Custom Methods**
  - [ ] `@PreAuthorize("@permissionEvaluator.canViewRole(#roleId)")`
  - [ ] Allow fine-grained authorization logic

- [ ] **Method-level security**
  - [ ] Apply @PreAuthorize to all controller methods
  - [ ] Apply @PreAuthorize to service methods for internal calls
  - [ ] Document required permissions in method JavaDoc

#### Permission Resolution Algorithm
- [ ] Implement permission resolver:
  ```
  Resolve permission for (userId, resourceType, actionType):
  
  1. Check if user has direct UserPermission override
     - If ALLOW: return GRANTED
     - If DENY: return DENIED
     - If INHERIT: continue to step 2
  
  2. Collect all roles assigned to user
     - For each role:
       - Query RolePermission for matching resource + action
       - If found: collect as "granted"
  
  3. Final decision:
     - If any role has permission: GRANTED
     - Otherwise: DENIED
  ```

- [ ] **Caching strategy**
  - [ ] Cache resolved permissions per user (2-5 min TTL)
  - [ ] Invalidate cache on permission/role/override changes
  - [ ] Support cache warming for high-activity users

#### Audit Logging Integration
- [ ] **Log all authorization decisions**
  - [ ] Access granted: log permission code, user, resource
  - [ ] Access denied: log permission code, user, resource, reason
  - [ ] Store in `audit_logs` table with timestamp

### 2.3 Security Hardening

#### Password Security
- [ ] **Hashing: BCrypt with strength 12**
  - [ ] Use `BCryptPasswordEncoder`
  - [ ] Never store plain passwords
  - [ ] Compare passwords using encoder's `matches()` method

- [ ] **Password Policies** (enforce at signup/reset)
  - [ ] Minimum 8 characters
  - [ ] Require mix: uppercase, lowercase, number, special char
  - [ ] No username/email in password
  - [ ] Prevent common passwords (configurable list)

#### Sensitive Data Protection
- [ ] **Never log sensitive data**
  - [ ] No passwords in logs
  - [ ] No tokens in logs
  - [ ] No credit cards/PII in logs

- [ ] **Mask sensitive fields in responses**
  - [ ] Mask email addresses: `u***@example.com` (if applicable)
  - [ ] Never return password hashes
  - [ ] Never return refresh tokens in response body

#### HTTPS & Transport Security
- [ ] **Enforce HTTPS in production**
  - [ ] Configure Spring Security to require HTTPS
  - [ ] Use HSTS (HTTP Strict-Transport-Security) header
  - [ ] Redirect HTTP to HTTPS

- [ ] **TLS/SSL Certificate Management**
  - [ ] Use valid certificates from trusted CA
  - [ ] Certificate rotation: 90 days before expiration
  - [ ] Pin certificate for mobile apps (if applicable)

#### Rate Limiting & DDoS Protection
- [ ] **Implement rate limiting**
  - [ ] 5 failed login attempts → lock account for 15 minutes
  - [ ] API rate limit: 100 requests/minute per user (configurable)
  - [ ] Endpoint-specific limits for sensitive operations

- [ ] **Request validation**
  - [ ] Validate Content-Type header
  - [ ] Limit request body size (max 10MB)
  - [ ] Validate all input parameters

---

## PHASE 3: PERMISSION RESOLUTION & COMPLEX LOGIC

### 3.1 Permission Resolution Logic

#### Algorithm Implementation
- [ ] **Three-level resolution strategy**
  1. User-level overrides (UserPermission table)
  2. Role-level permissions (RolePermission table via UserRole)
  3. Final effective permission set

- [ ] **Override resolution**
  - [ ] ALLOW override: grant permission immediately
  - [ ] DENY override: deny permission immediately
  - [ ] INHERIT override: use role-based permission

- [ ] **Role inheritance**
  - [ ] Support multiple roles per user
  - [ ] Union of permissions from all roles
  - [ ] No permission reduction between roles

- [ ] **Time-based permissions** (optional enhancement)
  - [ ] UserRole has `effectiveFrom` and `effectiveTo`
  - [ ] Only include role permissions if current time is in range
  - [ ] Compute active roles in permission evaluation

#### Permission Cache Management
- [ ] **Cache strategy**
  - [ ] Cache key: `user:{userId}:permissions`
  - [ ] TTL: 5 minutes (configurable)
  - [ ] Store: Redis or in-memory map

- [ ] **Cache invalidation triggers**
  - [ ] User assigned new role
  - [ ] User role removed
  - [ ] Permission assigned to role
  - [ ] Permission removed from role
  - [ ] User permission override created/updated/deleted

- [ ] **Distributed cache support** (for multi-server deployment)
  - [ ] Use Redis for cache backend
  - [ ] Pub/sub for cache invalidation across instances

#### Performance Optimization
- [ ] **Query optimization**
  - [ ] Use `@EntityGraph` to load permission hierarchy in single query
  - [ ] Batch load user roles for multiple users
  - [ ] Index on `user_id`, `role_id`, `permission_id`

- [ ] **Lazy loading strategy**
  - [ ] Load permissions only when needed
  - [ ] Separate endpoint for getting full permission matrix
  - [ ] Don't include all permissions in every login response

### 3.2 Complex Authorization Scenarios

#### Multi-level Hierarchy Support
- [ ] **Department/Store-based permissions** (future enhancement)
  - [ ] User can manage permissions for their department only
  - [ ] Inherit parent department permissions
  - [ ] Support delegation chain

- [ ] **Resource-scoped permissions** (future enhancement)
  - [ ] Permission valid only for specific store/customer/region
  - [ ] Example: `order.view` with scope `store_id:123`

#### Conditional Permissions
- [ ] **Time-based access** (future enhancement)
  - [ ] Permission valid only during business hours
  - [ ] Permission valid only on weekdays
  - [ ] Special permissions for holidays

- [ ] **Resource-specific conditions** (future enhancement)
  - [ ] Can modify order only if status != PAID
  - [ ] Can delete user only if not referenced in orders

---

## PHASE 4: FRONTEND API INTEGRATION

### 4.1 Frontend Service Layer Setup

#### HTTP Client Configuration
- [ ] **Axios Instance Wrapper** (enhance existing `axiosInstance.ts`)
  - [ ] Base URL: `https://api.example.com/api/v1`
  - [ ] Default headers: `Content-Type: application/json`
  - [ ] Automatic token injection from memory
  - [ ] Automatic refresh token handling (request interceptor)

- [ ] **Request Interceptor**
  - [ ] Add `Authorization: Bearer {accessToken}` to all requests
  - [ ] Add request timestamp and correlation ID
  - [ ] Log requests in development mode

- [ ] **Response Interceptor**
  - [ ] Check response status code
  - [ ] If 401 & token expired: call refresh endpoint
  - [ ] Retry original request with new token
  - [ ] If refresh fails: redirect to login
  - [ ] Parse response: extract data or errors

- [ ] **Error Handling Interceptor**
  - [ ] Convert server errors to standard error format
  - [ ] Extract error codes and messages
  - [ ] Display user-friendly error messages
  - [ ] Log errors for debugging

#### API Service Classes
- [ ] **RoleService** (`services/roleApi.ts`)
  - [ ] `getRoles(page, size, filters): Promise<Page<Role>>`
  - [ ] `getRoleById(id): Promise<Role>`
  - [ ] `createRole(data): Promise<Role>`
  - [ ] `updateRole(id, data): Promise<Role>`
  - [ ] `deleteRole(id): Promise<void>`
  - [ ] `duplicateRole(id, data): Promise<Role>`
  - [ ] `assignPermissions(roleId, permissionIds): Promise<Role>`
  - [ ] `removePermission(roleId, permissionId): Promise<void>`

- [ ] **PermissionService** (`services/permissionApi.ts`)
  - [ ] `getPermissions(filters): Promise<Permission[]>`
  - [ ] `getPermissionMatrix(): Promise<PermissionMatrix>`
  - [ ] `getPermissionById(id): Promise<Permission>`
  - [ ] `resolveUserPermission(userId, permission): Promise<boolean>`

- [ ] **UserPermissionService** (`services/userPermissionApi.ts`)
  - [ ] `getUserPermissions(userId): Promise<UserPermissions>`
  - [ ] `getEffectivePermissions(userId): Promise<string[]>`
  - [ ] `overridePermission(userId, permissionId, data): Promise<void>`
  - [ ] `removeOverride(userId, permissionId): Promise<void>`
  - [ ] `bulkOverride(userId, data): Promise<UserPermissions>`

- [ ] **UserRoleService** (`services/userRoleApi.ts`)
  - [ ] `getUserRoles(userId): Promise<UserRole[]>`
  - [ ] `assignRoleToUser(userId, roleId): Promise<UserRole>`
  - [ ] `removeRoleFromUser(userId, roleId): Promise<void>`

- [ ] **AuditLogService** (`services/auditLogApi.ts`)
  - [ ] `getAuditLogs(filters): Promise<Page<AuditLog>>`
  - [ ] `getAuditLog(id): Promise<AuditLog>`

### 4.2 React State Management (Zustand/Redux)

#### Global State Structure
- [ ] **RoleStore**
  ```typescript
  {
    roles: Role[];
    loading: boolean;
    error: string | null;
    
    // Actions
    fetchRoles: (page, size) => Promise<void>;
    createRole: (data) => Promise<void>;
    updateRole: (id, data) => Promise<void>;
    deleteRole: (id) => Promise<void>;
    clearRoles: () => void;
  }
  ```

- [ ] **PermissionStore**
  ```typescript
  {
    permissions: Permission[];
    permissionMatrix: PermissionMatrix | null;
    loading: boolean;
    error: string | null;
    
    // Actions
    fetchPermissions: (filters) => Promise<void>;
    fetchPermissionMatrix: () => Promise<void>;
    clearPermissions: () => void;
  }
  ```

- [ ] **UserPermissionStore**
  ```typescript
  {
    userPermissions: Record<string, UserPermissions>;
    loading: Record<string, boolean>;
    
    // Actions
    fetchUserPermissions: (userId) => Promise<void>;
    overridePermission: (userId, permissionId, data) => Promise<void>;
    removeOverride: (userId, permissionId) => Promise<void>;
    clearUserPermissions: (userId) => void;
  }
  ```

- [ ] **UIStore** (for permission matrix modal state)
  ```typescript
  {
    selectedRole: Role | null;
    selectedPermissions: Set<string>;
    saveInProgress: boolean;
    
    // Actions
    selectRole: (role) => void;
    togglePermission: (id) => void;
    setSaveInProgress: (bool) => void;
    reset: () => void;
  }
  ```

#### Store Implementation
- [ ] Use Zustand for lightweight state management
- [ ] Persist selected state to localStorage (user preferences)
- [ ] Clear sensitive data on logout
- [ ] Implement loading states for all async operations
- [ ] Implement error boundary for error display

### 4.3 React Components Integration

#### RoleManagementPage Enhancements
- [ ] **Replace mock data with API calls**
  - [ ] Load roles on component mount
  - [ ] Implement pagination controls
  - [ ] Add loading skeleton
  - [ ] Add error boundary with retry

- [ ] **Delete role flow**
  - [ ] Show confirmation dialog
  - [ ] Disable delete button if role has users
  - [ ] Show error if deletion fails
  - [ ] Remove from UI on success

- [ ] **Navigate to edit permissions**
  - [ ] Pass selected role to PermissionMatrixPage
  - [ ] Load role's current permissions

#### CreateRolePage Integration
- [ ] **Validate role code uniqueness** (real-time)
  - [ ] Debounced API call on code input change
  - [ ] Show validation error if exists
  - [ ] Disable submit button if validation fails

- [ ] **Create role flow**
  - [ ] Call createRole API
  - [ ] Show loading state during submission
  - [ ] Handle errors: duplicate code, server error
  - [ ] Redirect to role management on success
  - [ ] Show success toast

#### PermissionMatrixPage Integration
- [ ] **Load permission matrix**
  - [ ] Fetch full hierarchy on page load
  - [ ] Display as tree or table structure
  - [ ] Show permission codes for debugging

- [ ] **Load role's current permissions**
  - [ ] Pre-check assigned permissions
  - [ ] Highlight in UI

- [ ] **Save changes flow**
  - [ ] Collect selected permissions
  - [ ] Call assignPermissionsToRole API
  - [ ] Show loading state
  - [ ] Handle errors
  - [ ] Refresh role data on success
  - [ ] Show success toast

#### UserOverridesPage Integration
- [ ] **Load user's permissions**
  - [ ] Display inherited permissions from roles
  - [ ] Display current overrides
  - [ ] Show permission source (role name or override)

- [ ] **Apply overrides**
  - [ ] Toggle ALLOW/DENY/INHERIT for each permission
  - [ ] Show reason field
  - [ ] Call bulkOverride API
  - [ ] Handle errors
  - [ ] Show success toast

### 4.4 Error Handling & User Feedback

#### Error Display Components
- [ ] **Toast notifications** (success, error, warning)
  - [ ] Auto-dismiss after 5 seconds
  - [ ] Show error codes for debugging
  - [ ] Actionable error messages

- [ ] **Error boundaries**
  - [ ] Catch component errors
  - [ ] Display fallback UI
  - [ ] Log to error tracking service

- [ ] **Validation error display**
  - [ ] Show field-level errors
  - [ ] Highlight invalid fields
  - [ ] Focus first invalid field

#### API Error Handling Strategy
- [ ] Map backend error codes to user messages
- [ ] Implement error recovery strategies
- [ ] Retry logic for transient failures
- [ ] Log errors for debugging

---

## PHASE 5: REPOSITORY & DATABASE

### 5.1 Repository Implementation

#### Read Operations
- [ ] Implement efficient queries with JPA
- [ ] Use `@EntityGraph` to load related entities
- [ ] Avoid N+1 query problems
- [ ] Implement query optimization for large datasets

#### Write Operations
- [ ] Transactional operations
- [ ] Optimistic locking for concurrent updates
- [ ] Batch operations for bulk inserts/updates

#### Testing
- [ ] Unit tests with mocked repository
- [ ] Integration tests with actual database
- [ ] Test edge cases and boundary conditions

### 5.2 Database Migrations

#### Flyway Migration Strategy
- [ ] Version naming: `V{version}__description.sql`
- [ ] Each migration is atomic
- [ ] Rollback plan for each migration

#### Initial RBAC Schema Migration
- [ ] Create base tables (if not exists)
- [ ] Create indexes for performance
- [ ] Add constraints (foreign keys, unique)
- [ ] Seed default roles/permissions

#### Versioning Convention
- [ ] V1: Initial schema (users, roles, permissions, etc.)
- [ ] V2+: Incremental changes (new columns, new tables, etc.)

---

## PHASE 6: TESTING CHECKLIST

### 6.1 Unit Testing

#### Service Layer Tests
- [ ] **RoleService tests**
  - [ ] `testCreateRoleSuccess()` - valid input
  - [ ] `testCreateRoleDuplicateCode()` - error handling
  - [ ] `testUpdateRole()` - modify existing role
  - [ ] `testDeleteRole()` - soft delete
  - [ ] `testGetRoleWithPermissions()` - eager load

- [ ] **PermissionService tests**
  - [ ] `testResolveUserPermission()` - all scenarios (ALLOW, DENY, INHERIT)
  - [ ] `testGetPermissionMatrix()` - hierarchy structure
  - [ ] `testCachePermissions()` - cache invalidation

- [ ] **PermissionEvaluationService tests**
  - [ ] `testUserWithRole()` - inherits role permissions
  - [ ] `testUserWithOverride()` - override takes precedence
  - [ ] `testMultipleRoles()` - union of permissions
  - [ ] `testTimeBoundRole()` - time-based access (if implemented)
  - [ ] `testCachePerformance()` - verify caching works

#### Controller Tests
- [ ] **RoleController tests**
  - [ ] `testGetRoles()` - pagination
  - [ ] `testGetRoleById()` - not found error
  - [ ] `testCreateRole()` - validation errors
  - [ ] `testDeleteRole()` - authorization check

- [ ] **PermissionController tests**
  - [ ] `testGetPermissionMatrix()` - response structure

#### Repository Tests
- [ ] **RoleRepository tests**
  - [ ] `testFindByCode()` - unique constraint
  - [ ] `testFindRolesWithPermissions()` - eager loading

- [ ] **PermissionRepository tests**
  - [ ] `testFindByCode()` - code uniqueness
  - [ ] `testFindPermissionHierarchy()` - hierarchy structure

### 6.2 Integration Testing

#### Database Integration Tests
- [ ] Use H2 in-memory database for tests
- [ ] Flyway migrations run before tests
- [ ] Clean database between tests (or use transactions)

#### End-to-End API Tests
- [ ] **Authentication flow**
  - [ ] Login endpoint
  - [ ] Token refresh endpoint
  - [ ] Access with valid token
  - [ ] Access with expired token
  - [ ] Access with invalid token

- [ ] **Role management workflow**
  - [ ] Create role
  - [ ] Assign permissions
  - [ ] Get role with permissions
  - [ ] Update role
  - [ ] Delete role

- [ ] **Permission evaluation flow**
  - [ ] User with role has permission
  - [ ] User without role denied
  - [ ] Override allows denied permission
  - [ ] Override denies allowed permission

#### Security Tests
- [ ] **CORS policy**
  - [ ] Request from allowed origin succeeds
  - [ ] Request from disallowed origin rejected

- [ ] **HTTPS enforcement**
  - [ ] HTTP request redirected to HTTPS (in prod)

- [ ] **Authorization tests**
  - [ ] Endpoint requires permission
  - [ ] User without permission gets 403
  - [ ] Admin can bypass restrictions

### 6.3 Frontend Testing

#### Component Unit Tests
- [ ] **RoleManagementPage**
  - [ ] Renders roles from store
  - [ ] Delete button calls API
  - [ ] Loading state shown during fetch
  - [ ] Error displayed on failure

- [ ] **PermissionMatrixPage**
  - [ ] Permission tree rendered
  - [ ] Checkboxes reflect selected permissions
  - [ ] Save button disabled until changes
  - [ ] Bulk assign works

- [ ] **UserOverridesPage**
  - [ ] Permissions listed with sources
  - [ ] Can toggle overrides
  - [ ] Bulk update works

#### Integration Tests
- [ ] Mock API responses
- [ ] Test complete user workflows
- [ ] Verify store updates
- [ ] Verify error handling

#### E2E Tests (Cypress/Playwright)
- [ ] Full workflow tests
  - [ ] Create role → assign permissions → verify
  - [ ] Override user permission → verify effective permission
  - [ ] Delete role → verify cleanup

---

## PHASE 7: VALIDATION & ERROR HANDLING

### 7.1 Input Validation Checklist

#### Request-level Validation
- [ ] Use `@Valid` on @RequestBody parameters
- [ ] Use `@NotBlank`, `@NotNull`, `@NotEmpty` on fields
- [ ] Use `@Size`, `@Length` for string length validation
- [ ] Use `@Pattern` for format validation (role codes, emails, etc.)
- [ ] Use `@Email` for email fields
- [ ] Custom validators for complex rules

#### Business Logic Validation (Service layer)
- [ ] Validate business constraints (role code uniqueness, etc.)
- [ ] Check resource existence before operations
- [ ] Verify authorization for requested action
- [ ] Validate state transitions (e.g., can't delete active role)

#### Example Validations
- [ ] Role code: alphanumeric + underscore, 3-20 chars
- [ ] Permission code: lowercase letters + underscores, format `{resource}.{action}`
- [ ] Override reason: optional, max 200 chars
- [ ] Pagination size: min 1, max 100

### 7.2 Error Handling Checklist

#### Error Code Definition
- [ ] All domain errors have ErrorCode enum entry
- [ ] Format: `{DOMAIN}_{3-digit number}` (e.g., `IAM_001`)
- [ ] HTTP status mapped to each error code

#### Exception Types
- [ ] **ValidationException** - input validation failed
- [ ] **ResourceNotFoundException** - entity not found
- [ ] **AccessDeniedException** - permission denied
- [ ] **UnauthorizedException** - authentication required
- [ ] **ConflictException** - resource already exists
- [ ] **AppException** - base exception for all app errors

#### Global Exception Handler
- [ ] Catch all exception types
- [ ] Convert to ApiErrorResponse
- [ ] Log errors with appropriate level
- [ ] Return consistent error response format
- [ ] Include timestamp, error code, message

#### Error Response Format
- [ ] Always follow standard format
- [ ] Include error code for programmatic handling
- [ ] Include message for user display
- [ ] Include field errors for validation failures
- [ ] Include timestamp for debugging
- [ ] Never include stack traces in production

---

## PHASE 8: REFACTORING & CODE QUALITY

### 8.1 Code Quality Checklist

#### Architecture Review
- [ ] Verify layered architecture is followed
- [ ] Check separation of concerns
- [ ] Ensure no business logic in controllers
- [ ] Ensure no database access in services (use repositories)
- [ ] Verify DTOs used for API contracts

#### Code Standards
- [ ] All classes follow naming conventions
- [ ] All methods have clear, descriptive names
- [ ] All complex logic has comments
- [ ] No code duplication (DRY principle)
- [ ] No magic numbers/strings (use constants)

#### Spring Boot Best Practices
- [ ] Use @Component, @Service, @Repository stereotypes
- [ ] Use dependency injection, not static access
- [ ] Use @Transactional for transaction management
- [ ] Use @Value for externalized configuration
- [ ] Use @ConfigurationProperties for grouped config

### 8.2 Performance Optimization

#### Query Optimization
- [ ] Use @EntityGraph for eager loading
- [ ] Add indexes on frequently queried columns
- [ ] Use @Query with custom JPQL for complex queries
- [ ] Implement pagination for large result sets
- [ ] Avoid SELECT * - specify needed columns

#### Caching Strategy
- [ ] Cache permission matrices (TTL: 15 min)
- [ ] Cache user permissions (TTL: 5 min)
- [ ] Cache role data (TTL: 30 min)
- [ ] Invalidate caches on changes

#### Connection Pool
- [ ] Configure HikariCP with optimal settings
- [ ] Max pool size: 20-30 (adjust based on load)
- [ ] Connection timeout: 30 seconds
- [ ] Max lifetime: 30 minutes

### 8.3 Logging & Monitoring

#### Structured Logging
- [ ] Use SLF4J + Logback
- [ ] Log levels: ERROR, WARN, INFO, DEBUG
- [ ] Include correlation ID for tracing
- [ ] Log all authorization decisions
- [ ] Log all data modifications

#### Monitoring Metrics
- [ ] Track API response times
- [ ] Monitor error rates
- [ ] Track cache hit/miss rates
- [ ] Monitor database connection pool
- [ ] Track JWT token usage

---

## PHASE 9: SECURITY HARDENING & BEST PRACTICES

### 9.1 Authentication Security

#### Token Security
- [ ] JWT secret stored in environment variable (min 32 chars)
- [ ] Never commit secrets to repository
- [ ] Rotate secrets regularly (quarterly)
- [ ] Use HS256 or RS256 algorithm (avoid HS512 with weak secrets)
- [ ] Include `jti` (JWT ID) claim for token revocation

#### Password Security
- [ ] Hash with BCrypt (strength 12+)
- [ ] Enforce password policies (min 8 chars, complexity)
- [ ] No password history reuse (last 5 passwords)
- [ ] Password expiration: 90 days (optional)
- [ ] Account lockout after 5 failed attempts

#### Session Security
- [ ] Session timeout: 30 minutes inactivity
- [ ] Force re-authentication for sensitive operations
- [ ] Invalidate sessions on logout
- [ ] Single active session per user (optional, can be enforced)

### 9.2 Authorization Security

#### Permission Enforcement
- [ ] All endpoints protected by @PreAuthorize
- [ ] Use permission codes, not roles
- [ ] Implement least privilege principle
- [ ] Deny by default, allow explicitly

#### Audit Logging
- [ ] Log all permission-related changes
- [ ] Log all API access attempts
- [ ] Log failed authorization attempts
- [ ] Retain logs for 1 year minimum

### 9.3 Data Protection

#### Encryption
- [ ] Sensitive data encrypted at rest (if applicable)
- [ ] HTTPS/TLS for data in transit
- [ ] Use strong cipher suites (TLS 1.2+)

#### Data Minimization
- [ ] Don't collect unnecessary data
- [ ] Don't expose sensitive data in APIs
- [ ] Mask PII in logs
- [ ] Regular data cleanup (retention policy)

### 9.4 API Security

#### Input Validation
- [ ] Validate all inputs
- [ ] Reject unknown fields (@JsonIgnoreProperties on DTOs)
- [ ] Limit request size
- [ ] Rate limiting per IP/user

#### Output Encoding
- [ ] Encode JSON responses properly
- [ ] No HTML in JSON responses
- [ ] Escape special characters

#### API Versioning
- [ ] Version API from start (`/api/v1/`)
- [ ] Maintain backward compatibility
- [ ] Deprecate old versions with timeline
- [ ] Document breaking changes

---

## PHASE 10: FRONTEND IMPLEMENTATION DETAILS

### 10.1 State Management Deep Dive

#### Permission Store Implementation
```typescript
// stores/permissionStore.ts
interface PermissionState {
  matrix: PermissionMatrix | null;
  isLoading: boolean;
  error: string | null;
}

// Actions will:
// 1. Fetch from API
// 2. Transform to UI format
// 3. Update store
// 4. Handle errors gracefully
```

#### User Permission Store Implementation
```typescript
// stores/userPermissionStore.ts
interface UserPermissionState {
  userId: string | null;
  inherited: Permission[];
  overridden: PermissionOverride[];
  effective: string[];
  isLoading: boolean;
}

// Actions will:
// 1. Fetch user's effective permissions
// 2. Separate inherited vs overridden
// 3. Compute final set
// 4. Cache in localStorage
```

### 10.2 Component Integration Patterns

#### HOC Pattern for Permission Checks
```typescript
// HOC to wrap components requiring permission
function withPermission(WrappedComponent, requiredPermission) {
  return (props) => {
    const { effectivePermissions } = usePermissionStore();
    
    if (!effectivePermissions.includes(requiredPermission)) {
      return <AccessDenied />;
    }
    
    return <WrappedComponent {...props} />;
  };
}

// Usage:
export default withPermission(AdminPanel, 'iam.role.delete');
```

#### Hook Pattern for Permission Evaluation
```typescript
// Custom hook for permission checks
function usePermission() {
  const { effectivePermissions } = usePermissionStore();
  
  return {
    hasPermission: (code: string) => 
      effectivePermissions.includes(code),
    canView: (resource: string) => 
      effectivePermissions.includes(`${resource}.view`),
    canCreate: (resource: string) => 
      effectivePermissions.includes(`${resource}.create`),
    canUpdate: (resource: string) => 
      effectivePermissions.includes(`${resource}.update`),
    canDelete: (resource: string) => 
      effectivePermissions.includes(`${resource}.delete`),
  };
}

// Usage in component:
const MyComponent = () => {
  const { canDelete } = usePermission();
  
  return canDelete('role') ? <DeleteButton /> : null;
};
```

### 10.3 Forms & Validation

#### Form Validation Schema
- [ ] Define schema for each form (using Zod or similar)
- [ ] Validate on change (debounced)
- [ ] Validate on blur (immediate)
- [ ] Show field-level errors
- [ ] Disable submit until valid

#### Dynamic Form Components
- [ ] Permission selector component (checkboxes/treeview)
- [ ] Override form component (with reason field)
- [ ] Role selector component (dropdown/search)

### 10.4 UI/UX Improvements

#### Loading States
- [ ] Show skeleton loaders during fetch
- [ ] Show spinner during submission
- [ ] Disable buttons while loading

#### Error States
- [ ] Show error messages prominently
- [ ] Provide retry buttons
- [ ] Log errors for debugging

#### Success Feedback
- [ ] Toast notifications for completed actions
- [ ] Refresh data after mutations
- [ ] Auto-dismiss notifications

#### Empty States
- [ ] Show helpful message when no data
- [ ] Suggest next action (create, filter, etc.)
- [ ] Illustration for better UX

---

## PHASE 11: COMMIT ROADMAP & DEVELOPMENT ORDER

### 11.1 Recommended Development Sequence

#### Week 1: Backend Foundation
1. **Commit 1:** Setup Java project structure & dependencies
   - Add Spring Security, JWT, JPA/Hibernate
   - Configure Maven build

2. **Commit 2:** Create entity classes & database schema
   - Role, Permission, UserRole, UserPermission entities
   - Implement Flyway migrations

3. **Commit 3:** Create repository layer
   - Implement all CRUD repositories
   - Add custom query methods
   - Write repository tests

4. **Commit 4:** Implement service layer (part 1)
   - RoleService, PermissionService
   - Basic CRUD operations
   - Add unit tests

#### Week 2: Backend APIs & Security
5. **Commit 5:** Implement service layer (part 2)
   - PermissionEvaluationService (core logic)
   - UserPermissionService
   - Cache integration

6. **Commit 6:** Create DTO classes
   - Request/Response DTOs for all endpoints
   - Mapper implementations
   - Validation annotations

7. **Commit 7:** Implement controller layer
   - RoleController endpoints
   - PermissionController endpoints
   - User override endpoints

8. **Commit 8:** Setup JWT & Spring Security
   - JwtProvider, JwtFilter
   - SecurityConfig
   - Custom UserDetailsService

#### Week 3: Testing & Hardening
9. **Commit 9:** Add unit tests
   - Service layer tests
   - Repository tests
   - Controller tests

10. **Commit 10:** Add integration tests
    - End-to-end API tests
    - Database integration tests
    - Security tests

11. **Commit 11:** Error handling & validation
    - ErrorCode enum
    - GlobalExceptionHandler
    - Input validation

12. **Commit 12:** API documentation
    - OpenAPI/Swagger setup
    - Document all endpoints
    - Publish API spec

#### Week 4: Frontend Integration
13. **Commit 13:** Setup frontend project & dependencies
    - Install Axios, Zustand, React Query
    - Configure TypeScript

14. **Commit 14:** Create API service classes
    - RoleService, PermissionService
    - UserPermissionService, UserRoleService
    - Error handling

15. **Commit 15:** Implement state management
    - Zustand stores for roles, permissions, users
    - Store actions & selectors
    - Local storage persistence

16. **Commit 16:** Component integration (part 1)
    - RoleManagementPage with API
    - CreateRolePage with API
    - Loading & error states

#### Week 5: Frontend Completion
17. **Commit 17:** Component integration (part 2)
    - PermissionMatrixPage with API
    - UserOverridesPage with API
    - Full E2E workflows

18. **Commit 18:** Forms & validation
    - Role form validation
    - Permission form validation
    - Permission override form

19. **Commit 19:** UI/UX improvements
    - Toast notifications
    - Loading skeletons
    - Error boundaries

20. **Commit 20:** Testing & documentation
    - Component tests
    - Integration tests
    - User documentation

### 11.2 Git Commit Conventions

Format:
```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `refactor`: Code refactoring
- `test`: Adding/updating tests
- `docs`: Documentation
- `chore`: Build, CI/CD, dependencies

**Scopes:**
- `auth`, `iam`, `role`, `permission`, `api`, `ui`, `db`, etc.

**Examples:**
```
feat(role): implement role CRUD API endpoints
test(permission): add permission evaluation service tests
refactor(api): reorganize response DTOs
docs(api): document permission matrix endpoint
```

---

## PHASE 12: ENTERPRISE BEST PRACTICES

### 12.1 Architecture Best Practices

#### Modular Organization
- [ ] Organize code by domain (role, permission, user)
- [ ] Not by layer (controller, service, repository)
- [ ] Each module independent, loosely coupled

#### Clean Code Principles
- [ ] Single Responsibility Principle (SRP)
- [ ] Open/Closed Principle (OCP)
- [ ] Liskov Substitution Principle (LSP)
- [ ] Interface Segregation Principle (ISP)
- [ ] Dependency Inversion Principle (DIP)

#### Design Patterns
- [ ] Repository Pattern for data access
- [ ] Service Locator Pattern for services
- [ ] Builder Pattern for complex objects
- [ ] Strategy Pattern for permission evaluation
- [ ] Decorator Pattern for cross-cutting concerns

### 12.2 Security Best Practices

#### Least Privilege
- [ ] Users have minimum required permissions
- [ ] Regular permission audits
- [ ] Remove unused permissions

#### Defense in Depth
- [ ] Multiple layers of security checks
- [ ] Input validation + business logic validation
- [ ] Authentication + authorization checks
- [ ] Audit logging on sensitive operations

#### Zero Trust Model
- [ ] Verify every request
- [ ] Don't trust internal network
- [ ] Encrypt all data in transit
- [ ] Log all access attempts

### 12.3 Operational Best Practices

#### Monitoring & Alerting
- [ ] Track API performance (p50, p95, p99)
- [ ] Alert on error rate spikes
- [ ] Monitor cache hit rates
- [ ] Track permission evaluation performance

#### Deployment & Rollback
- [ ] Use feature flags for gradual rollout
- [ ] Backward-compatible API changes
- [ ] Quick rollback strategy
- [ ] Health checks before declaring deployment successful

#### Documentation
- [ ] API documentation (OpenAPI/Swagger)
- [ ] Architecture documentation (C4 model)
- [ ] Runbook for common operations
- [ ] Troubleshooting guide

### 12.4 Development Best Practices

#### Code Review
- [ ] Peer review before merge
- [ ] Check architecture adherence
- [ ] Verify security measures
- [ ] Test coverage requirements (min 70%)

#### Testing Strategy
- [ ] Unit tests for business logic
- [ ] Integration tests for API contracts
- [ ] E2E tests for critical workflows
- [ ] Security tests for auth/authz

#### Continuous Integration
- [ ] Automated tests on every commit
- [ ] Code quality checks (SonarQube, etc.)
- [ ] Security scanning (OWASP, etc.)
- [ ] Build artifacts on success

---

## PHASE 13: SCALABILITY & PERFORMANCE

### 13.1 Database Optimization

#### Indexing Strategy
- [ ] Index foreign keys
- [ ] Index frequently filtered columns
- [ ] Composite indexes for common query patterns
- [ ] Monitor unused indexes

#### Query Optimization
- [ ] Use EXPLAIN ANALYZE
- [ ] Avoid N+1 queries
- [ ] Batch queries when possible
- [ ] Use pagination for large result sets

#### Connection Pooling
- [ ] HikariCP configuration (20-30 connections)
- [ ] Connection timeout (30 sec)
- [ ] Max lifetime (30 min)
- [ ] Monitor pool usage

### 13.2 Caching Strategy

#### Multi-level Caching
- [ ] Application-level cache (Caffeine/Spring Cache)
- [ ] Distributed cache (Redis for production)
- [ ] Browser cache (HTTP cache headers)

#### Cache Invalidation
- [ ] Event-based invalidation
- [ ] TTL-based expiration
- [ ] Manual invalidation on critical changes

### 13.3 Load Balancing

#### Horizontal Scaling
- [ ] Stateless backend design
- [ ] Shared cache (Redis) for consistency
- [ ] Database as single source of truth

#### API Gateway
- [ ] Request rate limiting
- [ ] Authentication delegation
- [ ] Request routing
- [ ] Response caching

### 13.4 Asynchronous Processing

#### Event-Driven Architecture (future)
- [ ] Publish events for critical changes
- [ ] Async consumers for side effects
- [ ] Audit logging via events
- [ ] Permission cache invalidation via events

---

## PHASE 14: MIGRATION & DEPLOYMENT

### 14.1 Database Migration Strategy

#### Flyway Best Practices
- [ ] Version numbering: V{version}__description
- [ ] Atomic migrations (all or nothing)
- [ ] Test migrations in dev/staging first
- [ ] Rollback plan for each migration

#### Data Migration Checklist
- [ ] Backup before migration
- [ ] Test migration on clone
- [ ] Plan downtime if needed
- [ ] Verify data integrity post-migration

### 14.2 Application Deployment

#### Deployment Checklist
- [ ] All tests passing
- [ ] Code review approved
- [ ] Security scanning passed
- [ ] API documentation updated
- [ ] Release notes prepared

#### Rolling Deployment
- [ ] Deploy to one server
- [ ] Run smoke tests
- [ ] Monitor error rates
- [ ] Deploy to remaining servers

#### Rollback Plan
- [ ] Identify rollback criteria
- [ ] Test rollback procedure
- [ ] Keep previous version available
- [ ] Document rollback steps

---

## PHASE 15: PRODUCTION READINESS CHECKLIST

### 15.1 Pre-Production

#### Configuration Management
- [ ] All secrets in environment variables
- [ ] Config per environment (dev, staging, prod)
- [ ] No hardcoded values
- [ ] Documented all configuration options

#### Monitoring Setup
- [ ] Application metrics (response time, error rate)
- [ ] Database metrics (connection pool, query performance)
- [ ] Infrastructure metrics (CPU, memory, disk)
- [ ] Log aggregation (ELK stack or similar)

#### Documentation
- [ ] API documentation complete
- [ ] Architecture diagrams
- [ ] Database schema documented
- [ ] Deployment procedures
- [ ] Troubleshooting guide

#### Testing
- [ ] All tests passing (unit, integration, E2E)
- [ ] Test coverage >= 70%
- [ ] Load testing (spike, soak tests)
- [ ] Security testing (penetration test)

### 15.2 Production Monitoring

#### Real-time Alerts
- [ ] API error rate > 1%
- [ ] Response time > 1 second (p95)
- [ ] Database connection pool exhausted
- [ ] Cache hit rate < 50%
- [ ] Disk space < 20%
- [ ] Failed login attempts spike

#### Dashboard Metrics
- [ ] API request volume
- [ ] Error distribution
- [ ] Response time distribution
- [ ] Active user count
- [ ] Cache effectiveness
- [ ] Database performance

### 15.3 Backup & Recovery

#### Backup Strategy
- [ ] Daily database backups
- [ ] Backup retention: 30 days
- [ ] Test recovery procedure
- [ ] Store backups in different location

#### Disaster Recovery
- [ ] RTO (Recovery Time Objective): < 1 hour
- [ ] RPO (Recovery Point Objective): < 15 minutes
- [ ] Documented recovery procedures
- [ ] Regular DR drills

---

## PHASE 16-20: EXTENDED FEATURES & IMPROVEMENTS

### Phase 16: Advanced RBAC Features
- [ ] Time-based permission activation
- [ ] Resource-scoped permissions (store, department, region)
- [ ] Dynamic role inheritance
- [ ] Permission delegation

### Phase 17: Audit & Compliance
- [ ] Comprehensive audit logging
- [ ] Compliance reporting
- [ ] Data retention policies
- [ ] GDPR/privacy compliance

### Phase 18: Multi-Tenancy (if needed)
- [ ] Tenant isolation
- [ ] Tenant-specific configurations
- [ ] Cross-tenant security

### Phase 19: Advanced Caching
- [ ] Redis cluster for high availability
- [ ] Cache warming strategies
- [ ] Cache coherence across instances

### Phase 20: Performance & Optimization
- [ ] Database query optimization
- [ ] API response compression
- [ ] CDN integration for static assets
- [ ] Database read replicas for reporting

---

## FINAL IMPLEMENTATION DIAGRAM

```
┌──────────────────────────────────────────────────────────────┐
│                    RBAC CRM RETAIL SYSTEM                     │
├──────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌──────────────────┐              ┌──────────────────┐      │
│  │   Frontend       │              │   Backend        │      │
│  │   (React 18)     │── APIs──────→│ (Spring Boot 3)  │      │
│  │                  │←─────────────│                  │      │
│  │  • Role Mgmt     │  JWT Auth    │ • Controllers    │      │
│  │  • Permission    │  & Bearer    │ • Services       │      │
│  │    Matrix        │  Tokens      │ • Repositories   │      │
│  │  • User Override │              │ • Entities       │      │
│  └──────────────────┘              └──────────────────┘      │
│         │                                   │                 │
│         │ TypeScript                        │ Java            │
│         │ Zustand Store                     │ JPA/Hibernate   │
│         │ Axios                             │ Spring Security │
│         │                                   │                 │
│         └───────────────┬───────────────────┘                 │
│                         │                                     │
│                         ▼                                     │
│                  ┌─────────────┐                              │
│                  │  MySQL 8.x  │                              │
│                  │   Database  │                              │
│                  │             │                              │
│                  │ • roles     │                              │
│                  │ • permissions│                             │
│                  │ • role_perm │                              │
│                  │ • user_perm │                              │
│                  │ • user_roles│                              │
│                  │ • audit_logs│                              │
│                  └─────────────┘                              │
│                                                                │
├──────────────────────────────────────────────────────────────┤
│  Core Algorithm: PermissionEvaluationService                 │
│  ─────────────────────────────────────────                   │
│  1. Check UserPermission override                            │
│  2. Collect permissions from all assigned roles              │
│  3. Return union (GRANTED if any role has it)               │
│  4. Cache result for 5 minutes                               │
├──────────────────────────────────────────────────────────────┤
```

---

## QUICK REFERENCE: KEY FILES TO CREATE

### Backend Files
```
src/main/java/com/{company}/{project}/
├── common/
│   ├── response/
│   │   ├── ApiSuccessResponse.java
│   │   └── ApiErrorResponse.java
│   ├── exception/
│   │   ├── ErrorCode.java
│   │   ├── AppException.java
│   │   └── GlobalExceptionHandler.java
│   ├── security/
│   │   ├── JwtProvider.java
│   │   ├── JwtProperties.java
│   │   ├── JwtAuthenticationFilter.java
│   │   └── CustomUserDetailsService.java
│   └── config/
│       ├── SecurityConfig.java
│       └── OpenApiConfig.java
├── module/
│   ├── iam/
│   │   ├── controller/
│   │   │   ├── RoleController.java
│   │   │   └── PermissionController.java
│   │   ├── service/
│   │   │   ├── RoleService.java
│   │   │   ├── PermissionService.java
│   │   │   ├── PermissionEvaluationService.java ⭐
│   │   │   ├── UserPermissionService.java
│   │   │   └── AuditLogService.java
│   │   ├── repository/
│   │   │   ├── RoleRepository.java
│   │   │   ├── PermissionRepository.java
│   │   │   ├── UserPermissionRepository.java
│   │   │   ├── RolePermissionRepository.java
│   │   │   └── AuditLogRepository.java
│   │   ├── entity/
│   │   │   ├── Role.java
│   │   │   ├── Permission.java
│   │   │   ├── UserPermission.java
│   │   │   ├── RolePermission.java
│   │   │   └── AuditLog.java
│   │   ├── dto/
│   │   │   ├── request/
│   │   │   │   ├── CreateRoleRequest.java
│   │   │   │   ├── UpdateRoleRequest.java
│   │   │   │   └── PermissionOverrideRequest.java
│   │   │   └── response/
│   │   │       ├── RoleResponse.java
│   │   │       ├── PermissionResponse.java
│   │   │       └── UserPermissionsResponse.java
│   │   └── mapper/
│   │       ├── RoleMapper.java
│   │       └── PermissionMapper.java
```

### Frontend Files
```
src/
├── services/
│   ├── roleApi.ts
│   ├── permissionApi.ts
│   ├── userPermissionApi.ts
│   └── auditLogApi.ts
├── stores/
│   ├── roleStore.ts
│   ├── permissionStore.ts
│   ├── userPermissionStore.ts
│   └── uiStore.ts
├── components/
│   ├── PermissionMatrix.tsx
│   ├── RoleForm.tsx
│   ├── PermissionOverrideForm.tsx
│   └── PermissionTree.tsx
├── features/
│   ├── roles/
│   │   ├── pages/
│   │   │   ├── RoleManagementPage.tsx
│   │   │   ├── CreateRolePage.tsx
│   │   │   └── PermissionMatrixPage.tsx
│   │   └── components/
│   │       ├── RoleTable.tsx
│   │       └── RoleForm.tsx
│   └── users/
│       └── pages/
│           └── UserOverridesPage.tsx
├── hooks/
│   ├── useRoleApi.ts
│   ├── usePermissionApi.ts
│   └── useUserPermissions.ts
└── types/
    ├── role.ts
    ├── permission.ts
    └── user.ts
```

---

## SUCCESS CRITERIA

✅ **Phase Completion Checklist:**

- [ ] All backend services implemented and tested
- [ ] All APIs documented and tested (unit + integration)
- [ ] Frontend fully integrated with backend APIs
- [ ] Permission resolution working correctly (all scenarios)
- [ ] Permission cache implemented and working
- [ ] Audit logging comprehensive
- [ ] Error handling standardized
- [ ] Security hardening complete
- [ ] All tests passing (coverage >= 70%)
- [ ] Production-ready deployment checklist complete

---

## CONCLUSION

This checklist provides a complete roadmap for building an enterprise-grade RBAC system. Follow the phases sequentially, maintaining code quality and test coverage throughout. The system is designed to be scalable, maintainable, and production-ready.

**Estimated Timeline:** 5-6 weeks for MVP (following suggested commit roadmap)
**Team Size:** 2-3 engineers (1 backend, 1 frontend, 1 QA/DevOps)

---

**Document Version:** 2.0  
**Last Updated:** May 2026  
**Status:** Ready for Implementation
