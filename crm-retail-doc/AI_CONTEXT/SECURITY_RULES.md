# SECURITY_RULES.md — Security, Logging, OpenAPI & CORS

> Đọc file này khi làm task liên quan đến xác thực, phân quyền, cấu hình bảo mật, logging, hoặc tài liệu API.

---

## Cấu trúc file liên quan

```
common/
├── security/
│   ├── JwtProvider.java              ← tạo, parse, validate JWT
│   ├── JwtProperties.java            ← đọc config jwt từ application.yml
│   └── JwtAuthenticationFilter.java  ← filter xác thực, bypass public URLs
└── config/
    ├── SecurityConfig.java           ← SecurityFilterChain, CORS, BCrypt
    ├── OpenApiConfig.java            ← Swagger/OpenAPI config
    ├── CorsProperties.java           ← đọc config cors từ application.yml
    └── JacksonConfig.java
```

---

## 1. JWT

### Flow xác thực

```
Login (POST /api/v1/auth/login)
    │
    ├── Trả access_token  → lưu ở memory (frontend, không lưu localStorage)
    └── Trả refresh_token → lưu HttpOnly Cookie (không accessible qua JS)

Mọi request tiếp theo:
    Authorization: Bearer {access_token}

Khi access_token hết hạn:
    POST /api/v1/auth/refresh  ← browser tự gửi cookie kèm theo
    └── Trả access_token mới
```

### JwtProperties — đọc config từ yml

```java
// common/security/JwtProperties.java
@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "app.jwt")
public class JwtProperties {
    private String secret;
    private long   accessTokenExpirationMs;   // mặc định: 15 phút
    private long   refreshTokenExpirationMs;  // mặc định: 7 ngày
}
```

```yaml
# application-dev.yml
app:
  jwt:
    secret: ${JWT_SECRET}
    access-token-expiration-ms: 900000      # 15 phút
    refresh-token-expiration-ms: 604800000  # 7 ngày
```

### JwtProvider

```java
// common/security/JwtProvider.java
@Component
@RequiredArgsConstructor
@Slf4j
public class JwtProvider {

    private final JwtProperties jwtProperties;

    public String generateAccessToken(UserDetails userDetails) {
        return Jwts.builder()
                .subject(userDetails.getUsername())
                .claim("roles", userDetails.getAuthorities().stream()
                        .map(GrantedAuthority::getAuthority).toList())
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis()
                        + jwtProperties.getAccessTokenExpirationMs()))
                .signWith(getSigningKey())
                .compact();
    }

    public String extractUsername(String token) {
        return parseClaims(token).getSubject();
    }

    public boolean isTokenValid(String token) {
        try {
            parseClaims(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            log.warn("[JWT] Invalid token: {}", e.getMessage());
            return false;
        }
    }

    private Claims parseClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    private SecretKey getSigningKey() {
        return Keys.hmacShaKeyFor(
                Decoders.BASE64.decode(jwtProperties.getSecret()));
    }
}
```

### JwtAuthenticationFilter

Hỗ trợ 2 loại bypass:
- **Bypass hoàn toàn** — mọi HTTP method đều không cần JWT (ví dụ: `/api/v1/auth/**`)
- **Bypass theo method** — chỉ bypass khi đúng method chỉ định (ví dụ: `GET /api/v1/products` public, nhưng `POST /api/v1/products` vẫn cần JWT)

```java
// common/security/JwtAuthenticationFilter.java
@Component
@RequiredArgsConstructor
@Slf4j
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtProvider              jwtProvider;
    private final CustomUserDetailsService userDetailsService;

    // ── Bypass hoàn toàn — mọi method ────────────────────────────
    // Phải khớp với PUBLIC_URLS trong SecurityConfig
    private static final List<String> PUBLIC_PATHS = List.of(
        "/api/v1/auth/",
        "/v3/api-docs",
        "/swagger-ui",
        "/actuator/health"
    );

    // ── Bypass theo method cụ thể — {method}:{path-prefix} ───────
    private static final List<String> PUBLIC_METHOD_PATHS = List.of(
        "GET:/api/v1/products",
        "GET:/api/v1/categories",
        "GET:/api/v1/stores"
    );

    /**
     * Trả về true → bỏ qua doFilterInternal hoàn toàn.
     *
     * Case 1: path nằm trong PUBLIC_PATHS → bypass mọi method.
     * Case 2: "{METHOD}:{path}" nằm trong PUBLIC_METHOD_PATHS → bypass đúng method đó.
     */
    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path   = request.getServletPath();
        String method = request.getMethod();

        // Case 1 — bypass hoàn toàn
        boolean isPublicPath = PUBLIC_PATHS.stream().anyMatch(path::startsWith);

        // Case 2 — bypass theo method
        String methodPath = method + ":" + path;
        boolean isPublicMethodPath = PUBLIC_METHOD_PATHS.stream()
                .anyMatch(methodPath::startsWith);

        return isPublicPath || isPublicMethodPath;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        String token = extractToken(request);

        if (token != null && jwtProvider.isTokenValid(token)) {
            String username = jwtProvider.extractUsername(token);
            UserDetails userDetails = userDetailsService.loadUserByUsername(username);

            UsernamePasswordAuthenticationToken auth =
                    new UsernamePasswordAuthenticationToken(
                            userDetails, null, userDetails.getAuthorities());
            auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
            SecurityContextHolder.getContext().setAuthentication(auth);

            log.debug("[JwtFilter] Authenticated user: {}", username);
        }

        filterChain.doFilter(request, response);
    }

    private String extractToken(HttpServletRequest request) {
        String header = request.getHeader("Authorization");
        if (StringUtils.hasText(header) && header.startsWith("Bearer ")) {
            return header.substring(7);
        }
        return null;
    }
}
```

**Quy tắc bypass:**
- `PUBLIC_PATHS` — bypass **mọi method**, dùng cho auth, swagger, health check.
- `PUBLIC_METHOD_PATHS` — bypass **đúng method chỉ định**, format `"{METHOD}:{path-prefix}"`.
- Cả hai list phải **đồng bộ** với `authorizeHttpRequests` trong `SecurityConfig` — nếu thêm vào filter thì phải thêm vào Security config và ngược lại.
- Khi thêm endpoint public mới → cập nhật **cả hai chỗ**: `JwtAuthenticationFilter` và `SecurityConfig`.

**Quy tắc JWT:**
- Access token: lưu **memory** ở frontend — không bao giờ lưu `localStorage` hay `sessionStorage`.
- Refresh token: lưu **HttpOnly Cookie** — JS không đọc được, bảo vệ khỏi XSS.
- Không log nội dung token — chỉ log `username` hoặc `tokenId`.
- Secret key phải dùng biến môi trường `${JWT_SECRET}` — không hardcode.
- Access token expiration: **15 phút**. Refresh token: **7 ngày**.

---

## 2. Spring Security Config

```java
// common/config/SecurityConfig.java
@Configuration
@EnableWebSecurity
@EnableMethodSecurity                         // bật @PreAuthorize
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final CorsProperties          corsProperties;

    // ── Bypass hoàn toàn — mọi method ────────────────────────────
    // Phải khớp với PUBLIC_PATHS trong JwtAuthenticationFilter
    private static final String[] PUBLIC_URLS = {
        "/api/v1/auth/**",
        "/v3/api-docs/**",
        "/swagger-ui/**",
        "/swagger-ui.html",
        "/actuator/health"
    };

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        return http
                .csrf(AbstractHttpConfigurer::disable)
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        // Bypass hoàn toàn
                        .requestMatchers(PUBLIC_URLS).permitAll()
                        // Bypass theo method — phải khớp với PUBLIC_METHOD_PATHS trong JwtAuthenticationFilter
                        .requestMatchers(HttpMethod.GET, "/api/v1/products/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/categories/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/v1/stores/**").permitAll()
                        // Còn lại phải xác thực
                        .anyRequest().authenticated())
                .addFilterBefore(jwtAuthenticationFilter,
                        UsernamePasswordAuthenticationFilter.class)
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint(unauthorizedEntryPoint())
                        .accessDeniedHandler(accessDeniedHandler()))
                .build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);   // cost factor 12
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    // ── Exception handlers ────────────────────────────────────────

    private AuthenticationEntryPoint unauthorizedEntryPoint() {
        return (request, response, ex) -> {
            response.setStatus(HttpStatus.UNAUTHORIZED.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        };
    }

    private AccessDeniedHandler accessDeniedHandler() {
        return (request, response, ex) -> {
            response.setStatus(HttpStatus.FORBIDDEN.value());
            response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        };
    }
}
```

---

## 3. CORS

### CorsProperties

```java
// common/config/CorsProperties.java
@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "app.cors")
public class CorsProperties {
    private List<String> allowedOrigins;
    private List<String> allowedMethods;
    private List<String> allowedHeaders;
    private boolean      allowCredentials;
    private long         maxAge;
}
```

### CorsConfigurationSource (trong SecurityConfig)

```java
@Bean
public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration config = new CorsConfiguration();
    config.setAllowedOrigins(corsProperties.getAllowedOrigins());
    config.setAllowedMethods(corsProperties.getAllowedMethods());
    config.setAllowedHeaders(corsProperties.getAllowedHeaders());
    config.setAllowCredentials(corsProperties.isAllowCredentials());
    config.setMaxAge(corsProperties.getMaxAge());

    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/api/**", config);
    return source;
}
```

### application-dev.yml

```yaml
app:
  cors:
    allowed-origins:
      - http://localhost:3000
      - http://localhost:5173
    allowed-methods:
      - GET
      - POST
      - PUT
      - PATCH
      - DELETE
      - OPTIONS
    allowed-headers:
      - "*"
    allow-credentials: true
    max-age: 3600
```

### application-prod.yml

```yaml
app:
  cors:
    allowed-origins:
      - ${FRONTEND_URL}         # ví dụ: https://app.yourcompany.com
    allowed-methods:
      - GET
      - POST
      - PUT
      - PATCH
      - DELETE
      - OPTIONS
    allowed-headers:
      - Authorization
      - Content-Type
      - X-Requested-With
    allow-credentials: true
    max-age: 3600
```

**Quy tắc CORS:**
- Dev được phép `allowed-headers: "*"` để tiện develop.
- Prod **bắt buộc** khai báo rõ từng header được phép — không dùng `"*"`.
- `allowed-origins` prod dùng biến môi trường `${FRONTEND_URL}`.
- `allow-credentials: true` là bắt buộc vì dùng HttpOnly Cookie cho refresh token.

---

## 4. Role & Permission

Role và Permission được quản lý qua **entity trong DB** (thuộc `iam-module`) — không dùng constant class. `CustomUserDetailsService` load role + permission từ DB và map sang `GrantedAuthority` để Spring Security sử dụng.

### Entity (iam-module)

```java
// module/iam/entity/Role.java
@Entity
@Table(name = "roles")
@Getter @Setter @Builder
@NoArgsConstructor @AllArgsConstructor
public class Role {

    @Id
    @UuidGenerator
    @Column(length = 36, updatable = false, nullable = false)
    private String id;

    @Column(nullable = false, unique = true, length = 50)
    private String name;                    // ví dụ: "ROLE_ADMIN", "ROLE_MANAGER"

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(name = "role_permissions",
            joinColumns        = @JoinColumn(name = "role_id"),
            inverseJoinColumns = @JoinColumn(name = "permission_id"))
    private Set<Permission> permissions = new HashSet<>();
}
```

```java
// module/iam/entity/Permission.java
@Entity
@Table(name = "permissions")
@Getter @Setter @Builder
@NoArgsConstructor @AllArgsConstructor
public class Permission {

    @Id
    @UuidGenerator
    @Column(length = 36, updatable = false, nullable = false)
    private String id;

    @Column(nullable = false, unique = true, length = 100)
    private String name;                    // format: "{resource}:{action}" — ví dụ: "user:delete"
}
```

### CustomUserDetailsService — load authorities từ DB

```java
// module/user/service/CustomUserDetailsService.java
@Service
@RequiredArgsConstructor
public class CustomUserDetailsServiceImpl implements CustomUserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        User user = userRepository.findByEmailWithRoles(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + email));

        // Gộp cả role lẫn permission vào authorities
        Set<GrantedAuthority> authorities = new HashSet<>();

        user.getRoles().forEach(role -> {
            // Thêm role — Spring Security nhận dạng prefix "ROLE_"
            authorities.add(new SimpleGrantedAuthority(role.getName()));

            // Thêm toàn bộ permission của role đó
            role.getPermissions().forEach(perm ->
                    authorities.add(new SimpleGrantedAuthority(perm.getName())));
        });

        return new org.springframework.security.core.userdetails.User(
                user.getEmail(),
                user.getPassword(),
                user.isActive(),   // enabled
                true, true, true,  // accountNonExpired, credentialsNonExpired, accountNonLocked
                authorities);
    }
}
```

### Cách dùng @PreAuthorize

Vì authority được load từ entity DB, `@PreAuthorize` dùng **string khớp với giá trị `name` trong DB**:

```java
// Chỉ ADMIN
@PostMapping
@PreAuthorize("hasRole('ADMIN')")                       // khớp với role.name = "ROLE_ADMIN"
public ResponseEntity<ApiSuccessResponse<UserResponse>> createUser(...) { }

// ADMIN hoặc MANAGER
@GetMapping
@PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
public ResponseEntity<ApiSuccessResponse<Page<UserResponse>>> getAll(...) { }

// Permission cụ thể
@DeleteMapping("/{id}")
@PreAuthorize("hasAuthority('user:delete')")            // khớp với permission.name = "user:delete"
public ResponseEntity<Void> deleteUser(...) { }

// Chỉ cần đăng nhập
@GetMapping("/me")
@PreAuthorize("isAuthenticated()")
public ResponseEntity<ApiSuccessResponse<UserResponse>> getMe(...) { }
```

**Quy tắc phân quyền:**
- Luôn bật `@EnableMethodSecurity` — phân quyền ở method level, không chỉ URL level.
- Role name trong DB **bắt buộc** có prefix `ROLE_` (ví dụ `ROLE_ADMIN`) để `hasRole()` hoạt động đúng.
- Permission name format: `{resource}:{action}` (ví dụ `user:delete`, `order:read`).
- Không dùng constant class để chứa role/permission — source of truth là DB.
- Khi thêm role/permission mới → tạo migration SQL, không sửa code Java.
- `GlobalExceptionHandler` bắt `AccessDeniedException` → trả `ApiErrorResponse` với `AUTH_002`.

---

## 5. Password

```java
// Encode khi tạo user
String encoded = passwordEncoder.encode(request.password());
user.setPassword(encoded);

// Verify khi login
boolean matches = passwordEncoder.matches(rawPassword, user.getPassword());
```

**Quy tắc password:**
- Dùng `BCryptPasswordEncoder(12)` — cost factor 12, đủ an toàn cho production.
- **Không bao giờ** log, return, hoặc serialize password (kể cả dạng encoded).
- Response DTO (`UserResponse`) không được có field `password`.

---

## 6. Logging

### Cấu hình application-dev.yml

```yaml
logging:
  level:
    root: INFO
    com.{company}.{project}: DEBUG          # log toàn bộ project ở DEBUG
    org.springframework.security: DEBUG     # log security flow khi dev
    org.hibernate.SQL: DEBUG                # log câu query SQL
    org.hibernate.orm.jdbc.bind: TRACE      # log giá trị bind vào query
  pattern:
    console: "%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n"
  file:
    name: logs/app-dev.log
```

### Cấu hình application-prod.yml

```yaml
logging:
  level:
    root: WARN
    com.{company}.{project}: INFO
    org.springframework.security: WARN
    org.hibernate.SQL: WARN                 # tắt SQL log ở prod
  pattern:
    console: "%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n"
  file:
    name: logs/app.log
```

### Cách dùng log trong code

```java
@Service
@Slf4j
public class UserServiceImpl implements UserService {

    public UserResponse findById(String id) {
        log.debug("[UserService] findById: id={}", id);

        User user = userRepository.findById(id)
                .orElseThrow(() -> {
                    log.warn("[UserService] User not found: id={}", id);
                    return new AppException(ErrorCode.USER_NOT_FOUND);
                });

        log.debug("[UserService] Found user: email={}", user.getEmail());
        return userMapper.toResponse(user);
    }
}
```

**Quy tắc logging:**
- Dùng `@Slf4j` (Lombok) — không khởi tạo logger thủ công.
- Log format prefix: `[ClassName]` để dễ grep.
- **Tuyệt đối không log**: password, token, secret key, thông tin thẻ tín dụng.
- Level theo môi trường: `DEBUG` ở dev, `INFO/WARN` ở prod.
- `log.debug` — flow bình thường, chi tiết.
- `log.info` — sự kiện quan trọng (user login, order created).
- `log.warn` — lỗi nghiệp vụ có thể recover (not found, validation fail).
- `log.error` — lỗi không mong đợi, cần alert (exception trong `GlobalExceptionHandler`).

---

## 7. OpenAPI / Swagger

### OpenApiConfig

```java
// common/config/OpenApiConfig.java
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI openAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Retail API")
                        .description("API documentation for Retail Management System")
                        .version("v1.0.0"))
                .addSecurityItem(new SecurityRequirement().addList("bearerAuth"))
                .components(new Components()
                        .addSecuritySchemes("bearerAuth", new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")
                                .description("Nhập access token vào đây")));
    }
}
```

### Annotation trên Controller

```java
@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
@Tag(name = "User", description = "Quản lý người dùng")   // group trong Swagger UI
public class UserController {

    @Operation(summary = "Lấy user theo ID")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Thành công"),
        @ApiResponse(responseCode = "404", description = "User không tồn tại")
    })
    @GetMapping("/{id}")
    public ResponseEntity<ApiSuccessResponse<UserResponse>> getUserById(
            @PathVariable String id) { ... }

    @Operation(summary = "Tạo user mới")
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiSuccessResponse<UserResponse>> createUser(
            @RequestBody @Valid CreateUserRequest request) { ... }
}
```

### application-dev.yml

```yaml
springdoc:
  api-docs:
    path: /v3/api-docs
  swagger-ui:
    path: /swagger-ui.html
    tags-sorter: alpha
    operations-sorter: alpha
  show-actuator: false
```

### application-prod.yml

```yaml
springdoc:
  api-docs:
    enabled: false          # tắt hoàn toàn ở prod
  swagger-ui:
    enabled: false
```

**Quy tắc OpenAPI:**
- Mọi Controller **bắt buộc** có `@Tag` để group endpoint trong Swagger UI.
- Mọi endpoint **bắt buộc** có `@Operation(summary = ...)` mô tả ngắn.
- Swagger UI chỉ bật ở `dev` — **tắt hoàn toàn** ở `prod` (`enabled: false`).
- Endpoint `/v3/api-docs/**` và `/swagger-ui/**` phải nằm trong `PUBLIC_URLS` của SecurityConfig.
