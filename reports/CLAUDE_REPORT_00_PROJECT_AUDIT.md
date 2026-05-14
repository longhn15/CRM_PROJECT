# Cursor Report 00 - CRM Retail Project Audit

**Ngày**: 2026-05-09  
**Người thực hiện**: Senior Fullstack Engineer (AI)  
**Scope**: Audit codebase Backend & Frontend, xác định hiện trạng và lập kế hoạch triển khai modules còn lại.

---

## 1. Mức độ hiểu task

**Hiểu task**: 95%

**Task này là gì**:
- Đọc và audit toàn bộ codebase Backend (Spring Boot) và Frontend (React).
- Xác định tech stack và architecture hiện tại.
- Đánh giá các modules đã implement vs modules cần làm.
- Lập kế hoạch triển khai từng bước cho các modules còn lại.
- Xác định rủi ro kỹ thuật và đề xuất giải pháp.

**Phạm vi CÓ làm ở bước này**:
- ✅ Audit codebase Backend + Frontend
- ✅ Kiểm tra architecture và folder structure
- ✅ Phân tích tech stack hiện tại
- ✅ Xác định modules đã có vs chưa có
- ✅ Đề xuất cấu trúc mở rộng
- ✅ Lập kế hoạch chi tiết cho các phase tiếp theo

**Phạm vi KHÔNG làm ở bước này**:
- ❌ Không implement bất kỳ module/feature mới nào
- ❌ Không refactor code hiện có (chỉ audit)
- ❌ Không cài thêm package
- ❌ Không sửa logic hiện tại
- ❌ Không tạo test/mock API

**Điểm tinh chỉnh thông tin**:
- Project CRM Retail là Monolith ngành bán lẻ với 8 modules lên kế hoạch
- Hiện tại chỉ implement 3 modules: auth, iam, user
- Frontend có 3 pages hoàn thiện: LoginPage, SignUpPage, ResetPasswordPage
- Forgot Password flow vừa được kết nối (complete)

---

## 2. Công nghệ hiện tại của project

### 2a. Backend Stack

| Hạng mục | Công nghệ | Phiên bản | Ghi chú |
|---|---|---|---|
| **Framework** | Spring Boot | 3.2.5 | Stable, long-term support |
| **Language** | Java | 17 | LTS version |
| **Build tool** | Maven | 3.x | pom.xml management |
| **Database** | MySQL | 8.x | InnoDB, UTF8MB4 |
| **ORM** | Spring Data JPA + Hibernate | 6.x | Auto-mapping entities |
| **Migration** | Flyway | Latest | V1, V2, V3 migrations exist |
| **Auth** | Spring Security | 3.x | Filter chain, exception handling |
| **JWT** | JJWT | 0.12.5 | HS256 signing, token validation |
| **Validation** | Spring Validation + Bean Validation | — | `@Valid` annotations |
| **Mail** | Spring Mail | 3.x | Gmail SMTP config |
| **Redis** | Spring Data Redis | 3.x | Configured, cache + token storage |
| **Async/Scheduling** | `@EnableAsync` + `@EnableScheduling` | — | Configured in main app |
| **Mapper** | MapStruct | 1.5.5 | Code generation for DTO<->Entity |
| **API Documentation** | SpringDoc OpenAPI (Swagger) | 2.5.0 | `/swagger-ui.html` endpoint |
| **Logging** | SLF4J + Logback | Default | Console output |
| **Testing** | JUnit 5 + Spring Test | — | Configured but no tests written yet |

### 2b. Frontend Stack

| Hạng mục | Công nghệ | Phiên bản | Ghi chú |
|---|---|---|---|
| **Framework** | React | 19.0.1 | Hooks, latest stable |
| **Language** | TypeScript | ~5.8.2 | Full type safety |
| **Build tool** | Vite | 6.2.3 | Fast dev server, SWC |
| **Routing** | React Router DOM | 7.15.0 | BrowserRouter, nested routes |
| **Styling** | Tailwind CSS | 4.1.14 | Utility-first, `@tailwindcss/vite` |
| **HTTP Client** | Axios | 1.x | Interceptors, baseURL config |
| **Animations** | Motion (Framer Motion fork) | 12.23.24 | Smooth transitions, AnimatePresence |
| **Icons** | Lucide React | 0.546.0 | Lightweight icon library |
| **UI Components** | Custom built | — | No external UI library (shadcn, MUI...) |
| **State Management** | Context API | — | Local state only, no Zustand/Redux |
| **Global Store** | localStorage | — | Basic persistence, not real store |
| **Testing** | Not setup | — | No Vitest/Jest yet |
| **Linting** | TypeScript + ESLint | — | Basic config |
| **Prettier** | Not setup | — | Code formatting not enforced |

### 2c. Infrastructure & DevOps

| Item | Status | Details |
|---|---|---|
| **Development Environment** | ✅ Ready | Backend: Port 8080, Frontend: Port 3000 (Vite dev server) |
| **Database** | ✅ Ready | MySQL localhost:3306, Flyway auto-migration |
| **Cache** | ✅ Configured | Redis localhost:6379 |
| **Email** | ✅ Configured | Gmail SMTP for OTP/notifications |
| **CORS** | ✅ Configured | Frontend URL allowed in SecurityConfig |
| **API Versioning** | ✅ Standard | `/api/v1/*` prefix |
| **Documentation** | 🟡 Partial | Swagger configured but minimal API docs |
| **CI/CD** | ❌ Not setup | No GitHub Actions / Jenkins |
| **Docker** | ❌ Not setup | No Dockerfile / docker-compose |
| **Monitoring** | ❌ Not setup | No logs aggregation, APM |

---

## 3. Các file/thư mục đã kiểm tra

### 3a. Backend Structure

| Path | Mục đích | Status |
|---|---|---|
| `crm_be/pom.xml` | Dependencies, JDK 17 | ✅ Reviewed |
| `crm_be/src/main/java/com/crm/retail/` | Package root | ✅ Reviewed |
| `crm_be/src/main/java/com/crm/retail/CrmRetailApplication.java` | Spring Boot entry | ✅ Reviewed |
| `crm_be/src/main/java/com/crm/retail/common/` | Shared exception, response, security | ✅ Reviewed |
| `crm_be/src/main/java/com/crm/retail/modules/auth/` | Auth module (login, signup, forgot-password) | ✅ Complete |
| `crm_be/src/main/java/com/crm/retail/modules/iam/` | IAM module (roles, permissions) | ✅ Reviewed |
| `crm_be/src/main/java/com/crm/retail/modules/user/` | User module (profiles, staff) | ✅ Reviewed |
| `crm_be/src/main/resources/application.yml` | Main config (profile selection) | ✅ Reviewed |
| `crm_be/src/main/resources/application-dev.yml` | Dev config (DB, Redis, Mail) | ✅ Reviewed |
| `crm_be/src/main/resources/db/migration/` | V1-V3 Flyway migrations | ✅ Reviewed |

### 3b. Frontend Structure

| Path | Mục đích | Status |
|---|---|---|
| `crm_fe/package.json` | Dependencies, scripts | ✅ Reviewed |
| `crm_fe/vite.config.ts` | Build config | ✅ Reviewed |
| `crm_fe/tailwind.config.js` | Tailwind setup | ✅ Reviewed |
| `crm_fe/tsconfig.json` | TypeScript config | ✅ Reviewed |
| `crm_fe/src/main.tsx` | React entry with ToastProvider | ✅ Reviewed |
| `crm_fe/src/App.tsx` | Routing (login, signup, reset-password) | ✅ Reviewed |
| `crm_fe/src/pages/LoginPage.tsx` | Auth UI with Tailwind | ✅ Complete |
| `crm_fe/src/pages/SignUpPage.tsx` | Signup UI | ✅ Complete |
| `crm_fe/src/pages/ResetPasswordPage.tsx` | Forgot password 3-step flow | ✅ Complete |
| `crm_fe/src/components/auth/AuthLayout.tsx` | Shared auth layout | ✅ Reviewed |
| `crm_fe/src/components/Toast.tsx` | Toast notification system | ✅ Created |
| `crm_fe/src/services/axiosInstance.ts` | HTTP client with JWT | ✅ Created |
| `crm_fe/src/services/authApi.ts` | Auth API endpoints | ✅ Created |
| `crm_fe/.env.local` | Environment config | ✅ Created |

### 3c. Documentation Files

| File | Coverage | Status |
|---|---|---|
| `crm-retail-doc/AI_CONTEXT/AI_CONTEXT.md` | Project overview, modules, layer structure | ✅ Reviewed |
| `crm-retail-doc/AI_CONTEXT/BACKEND_RULES.md` | Naming conventions, folder structure, layer rules | ✅ Reviewed |
| `crm-retail-doc/AI_CONTEXT/DATABASE_RULES.md` | MySQL conventions, UUID strategy | ✅ Reviewed |
| `crm-retail-doc/AI_CONTEXT/API_PATTERNS.md` | Response format, HTTP methods, pagination | ✅ Reviewed |
| `crm-retail-doc/AI_CONTEXT/SECURITY_RULES.md` | JWT flow, CORS, authentication | ✅ Reviewed |
| `crm-retail-doc/AI_CONTEXT/ERROR_HANDLING.md` | ErrorCode enum, exception handling | ✅ Reviewed |
| `crm_fe/FORGOT_PASSWORD_INTEGRATION.md` | Frontend integration guide (just created) | ✅ Reviewed |
| `crm_be/FORGOT_PASSWORD_BACKEND_SETUP.md` | Backend setup guide (just created) | ✅ Reviewed |

---

## 4. Hiện trạng codebase

### 4a. Backend — Đã implement

```
✅ FOUNDATION
   ├── Common/Shared
   │   ├── Exception handling (AppException, GlobalExceptionHandler)
   │   ├── Response wrapping (ApiSuccessResponse, ApiErrorResponse)
   │   ├── Security config (JwtProvider, JwtAuthenticationFilter)
   │   └── Database base (UUID, audit columns: created_at, updated_at)
   │
   ├── Auth Module
   │   ├── Login (username/email + password)
   │   ├── Signup (with pending approval)
   │   ├── Refresh token (auto-refresh on 401)
   │   ├── Logout (token revocation)
   │   ├── Forgot password (OTP email flow ✅ 3-step)
   │   └── Setup password (for admin setup)
   │
   ├── IAM Module
   │   ├── Roles (RBAC structure)
   │   ├── Permissions (granular access control)
   │   └── Audit log ready
   │
   └── User Module
       ├── User profiles (with status tracking)
       ├── Staff profiles (employee_code, department)
       ├── Departments
       └── Soft delete support
```

### 4b. Backend — Cần implement

| Module | Features | Priority | Status |
|---|---|---|---|
| **Customer** | Customer profiles, segmentation, tier management | HIGH | ❌ Not started |
| **Catalog** | Products, categories, pricing rules | HIGH | ❌ Not started |
| **Sales** | Orders, order items, checkout, state machine | HIGH | ❌ Not started |
| **Promotion** | Promotion rules, discount calculation, budget management | HIGH | ❌ Not started |
| **Store** | Store info, staff assignment per store, working hours | MEDIUM | ❌ Not started |
| **Notification** | Email, SMS notifications (transactional) | MEDIUM | ❌ Not started |
| **Analytics** | Dashboard stats, chat logs, business metrics | MEDIUM | ❌ Not started |
| **Settings** | System configuration, feature flags | LOW | ❌ Not started |

### 4c. Frontend — Đã implement

```
✅ AUTH PAGES (Complete)
   ├── LoginPage
   │   └── Email/password form + validation + error toast
   ├── SignUpPage
   │   └── Email/password/confirm registration
   └── ResetPasswordPage
       ├── Step 1: Email verification + OTP
       ├── Step 2: Verify OTP
       └── Step 3: Reset password
   
✅ UTILITIES & INFRASTRUCTURE
   ├── Axios instance (JWT injection, auto-refresh)
   ├── Auth API service
   ├── Toast notification system
   ├── Validation utilities
   ├── Environment config (.env.local)
   └── TailwindCSS styling
```

### 4d. Frontend — Cần implement

| Component/Page | Features | Priority | Status |
|---|---|---|---|
| **Layout** | Sidebar, topbar, main layout shell | HIGH | ❌ Not started |
| **Dashboard** | Stats cards (revenue, orders, customers), quick links | HIGH | ❌ Not started |
| **Customers** | Customer list (paginated, searchable), profiles, create/edit | HIGH | ❌ Not started |
| **Products** | Product catalog, categories, pricing rules | HIGH | ❌ Not started |
| **Orders** | Order list, order details, checkout flow, status tracking | HIGH | ❌ Not started |
| **Promotions** | Create/manage promotions, discount rules, budget tracking | MEDIUM | ❌ Not started |
| **Stores** | Store info, locations, working hours, store settings | MEDIUM | ❌ Not started |
| **Staff** | Staff list per store, roles, performance metrics | MEDIUM | ❌ Not started |
| **Analytics** | Sales by period, customer segmentation, inventory metrics | MEDIUM | ❌ Not started |
| **Settings** | User settings, system configuration, feature flags | LOW | ❌ Not started |

### 4e. Rủi ro kỹ thuật

| Rủi ro | Mức độ | Mô tả | Giải pháp |
|---|---|---|---|
| **No global state** | 🟡 Trung bình | Frontend chỉ dùng localStorage, Context API thô | Implement Redux/Zustand hoặc Context wrapper |
| **API versioning** | 🟢 Thấp | Đã có `/api/v1`, dễ mở rộng | Giữ nguyên |
| **Database N+1 queries** | 🟡 Trung bình | Có thể xảy ra với relationships | Dùng `@EntityGraph` hoặc batch queries |
| **No API pagination** | 🟡 Trung bình | Chưa rõ chính sách pagination | Xác định strategy: limit/offset vs cursor |
| **Frontend no TypeScript setup** | 🟡 Trung bình | Chỉ dùng JSX basic type | Upgrade: `tsconfig.json` strict mode |
| **No error boundary** | 🟡 Trung bình | Frontend không có error fallback UI | Add React Error Boundary component |
| **Backend tests missing** | 🔴 Cao | Không có unit/integration tests | Start with @SpringBootTest + mockito |
| **Frontend tests missing** | 🔴 Cao | Không có vitest/jest setup | Setup Vitest + Testing Library |
| **CORS hardcoded** | 🟡 Trung bình | Frontend URL cấu hình trong code | Move to environment config |
| **No API rate limiting** | 🔴 Cao | Backend có thể bị abuse | Add Spring RateLimiter filter |
| **No input sanitization** | 🔴 Cao | Dữ liệu đầu vào chưa sanitize | Add validation, XSS protection |
| **No CSRF protection** | 🔴 Cao | JWT không có CSRF token | Add Spring Security CSRF filter |

---

## 5. Đề xuất cấu trúc triển khai

### 5a. Backend — Cấu trúc module mặc định

Tất cả modules sau phải tuân thủ layer structure này:

```
module/{moduleName}/
├── controller/
│   └── {ModuleName}Controller.java          ← REST endpoints
├── service/
│   ├── {ModuleName}Service.java             ← Interface
│   └── impl/
│       └── {ModuleName}ServiceImpl.java      ← Implementation
├── repository/
│   └── {ModuleName}Repository.java          ← JPA queries
├── entity/
│   └── {ModuleName}.java                    ← JPA entity
├── dto/
│   ├── request/
│   │   ├── Create{ModuleName}Request.java
│   │   └── Update{ModuleName}Request.java
│   └── response/
│       └── {ModuleName}Response.java
├── mapper/
│   └── {ModuleName}Mapper.java              ← Entity ↔ DTO mapping
├── constant/
│   └── {ModuleName}Constants.java           ← Constants
└── specification/
    └── {ModuleName}Specification.java       ← JPA Specifications (optional)
```

### 5b. Frontend — Cấu trúc folder đề xuất

```
crm_fe/src/
├── components/
│   ├── common/                       ← Reusable UI atoms
│   │   ├── Button.tsx
│   │   ├── Badge.tsx
│   │   ├── Card.tsx
│   │   ├── Modal.tsx
│   │   ├── Table.tsx
│   │   ├── Spinner.tsx
│   │   ├── EmptyState.tsx
│   │   ├── DataTable.tsx
│   │   ├── Form/
│   │   │   ├── Input.tsx
│   │   │   ├── Select.tsx
│   │   │   └── Textarea.tsx
│   │   └── index.ts                 ← Barrel export
│   │
│   └── layout/                       ← Layout shells
│       ├── AppLayout.tsx             ← Sidebar + Topbar + Outlet
│       ├── Sidebar.tsx               ← Nav menu
│       ├── Topbar.tsx                ← Top bar with user menu
│       └── PageContainer.tsx         ← Page content wrapper
│
├── pages/
│   ├── auth/                         ← Auth pages (move existing)
│   │   ├── LoginPage.tsx
│   │   ├── SignUpPage.tsx
│   │   └── ResetPasswordPage.tsx
│   │
│   ├── dashboard/
│   │   └── DashboardPage.tsx         ← Revenue, orders, customers stats
│   │
│   ├── customers/
│   │   ├── CustomerListPage.tsx
│   │   ├── CustomerDetailPage.tsx
│   │   └── CustomerCreatePage.tsx
│   │
│   ├── products/
│   │   ├── ProductListPage.tsx
│   │   ├── ProductDetailPage.tsx
│   │   ├── ProductCreatePage.tsx
│   │   └── CategoryPage.tsx
│   │
│   ├── orders/
│   │   ├── OrderListPage.tsx
│   │   ├── OrderDetailPage.tsx
│   │   └── CheckoutPage.tsx
│   │
│   ├── promotions/
│   │   ├── PromotionListPage.tsx
│   │   ├── PromotionDetailPage.tsx
│   │   └── PromotionCreatePage.tsx
│   │
│   ├── stores/
│   │   ├── StoreListPage.tsx
│   │   ├── StoreDetailPage.tsx
│   │   └── StoreSettingsPage.tsx
│   │
│   ├── staff/
│   │   ├── StaffListPage.tsx
│   │   ├── StaffDetailPage.tsx
│   │   └── StaffCreatePage.tsx
│   │
│   ├── customers/
│   │   ├── CustomerListPage.tsx
│   │   ├── CustomerDetailPage.tsx
│   │   └── CustomerCreatePage.tsx
│   │
│   ├── products/
│   │   ├── ProductListPage.tsx
│   │   ├── ProductDetailPage.tsx
│   │   └── ProductCreatePage.tsx
│   │
│   ├── orders/
│   │   ├── OrderListPage.tsx
│   │   ├── OrderDetailPage.tsx
│   │   └── OrderCreatePage.tsx
│   │
│   ├── promotions/
│   │   ├── PromotionListPage.tsx
│   │   ├── PromotionDetailPage.tsx
│   │   └── PromotionCreatePage.tsx
│   │
│   ├── analytics/
│   │   └── AnalyticsPage.tsx
│   │
│   └── settings/
│       └── SettingsPage.tsx
│
├── services/
│   ├── api/
│   │   ├── axiosInstance.ts         ← HTTP client
│   │   ├── authApi.ts
│   │   ├── chatbotApi.ts            ← Widget management
│   │   ├── documentApi.ts
│   │   ├── customerApi.ts
│   │   ├── productApi.ts
│   │   ├── orderApi.ts
│   │   ├── promotionApi.ts
│   │   ├── analyticsApi.ts
│   │   └── index.ts                 ← Barrel export
│   │
│   └── hooks/
│       ├── useAuth.ts               ← Auth context hook
│       ├── useChatbot.ts            ← Chatbot context hook
│       ├── useToast.ts              ← Toast hook
│       ├── useQuery.ts              ← Data fetching
│       └── index.ts
│
├── context/
│   ├── AuthContext.tsx              ← User auth state
│   ├── ChatbotContext.tsx           ← Current chatbot/widget
│   ├── ThemeContext.tsx             ← Dark mode, theme
│   └── index.ts
│
├── types/
│   ├── api.ts                       ← API response types
│   ├── entities.ts                  ← Entity types
│   ├── form.ts                      ← Form types
│   └── index.ts
│
├── utils/
│   ├── validation.ts                ← Form validators
│   ├── formatters.ts                ← Date, number formatting
│   ├── constants.ts                 ← App constants
│   ├── storage.ts                   ← localStorage helpers
│   └── index.ts
│
├── App.tsx                          ← Routing
├── main.tsx                         ← Entry
├── index.css                        ← Global styles
└── (existing files)
```

---

## 6. Kế hoạch triển khai theo phases

### Phase 1: Foundation (Week 1-2)

| Priority | Task | Dependencies | Effort | Owner |
|---|---|---|---|---|
| P0 | Global state (Auth + Chatbot Context) | — | 1d | Frontend |
| P0 | Common components (Button, Card, Modal, Table...) | — | 2d | Frontend |
| P0 | Layout (AppLayout, Sidebar, Topbar) | Common components | 1.5d | Frontend |
| P0 | Routing refactor (move auth pages, add stubs for new pages) | Layout | 1d | Frontend |
| P0 | Error Boundary + Error handling | — | 0.5d | Frontend |
| P1 | Backend test setup (JUnit 5, Mockito) | — | 1d | Backend |
| P1 | Frontend test setup (Vitest, Testing Library) | — | 1d | Frontend |

### Phase 2: Core Modules (Week 3-6)

**Backend (Parallel)**

| Module | API Endpoints | Effort | Status |
|---|---|---|---|
| **Customer** | Customers CRUD, Customer segments, Tier management | 3d | — |
| **Catalog** | Products CRUD, Categories CRUD, Pricing rules | 3d | — |
| **Sales** | Orders CRUD, OrderItems, Checkout, State machine, Invoice | 5d | — |
| **Promotion** | Promotions CRUD, Discount rules, Budget management | 3d | — |
| **Store** | Store CRUD, Working hours, Location management | 2d | — |

**Frontend (Following Backend)**

| Page | Features | Effort | Depends on |
|---|---|---|---|
| **Dashboard** | Revenue card, top customers, recent orders, KPIs | 2d | Backend stats API |
| **Customers** | List (paginated, searchable), details, create, edit, segmentation | 2d | Backend Customer API |
| **Products** | List with categories, details, create, edit, pricing | 2d | Backend Catalog API |
| **Orders** | List, details, checkout flow, status tracking, filters | 2.5d | Backend Sales API |
| **Promotions** | List, create, rule builder, budget tracking | 2.5d | Backend Promotion API |
| **Stores** | List, details, settings, working hours, location | 1.5d | Backend Store API |
| **Staff** | List per store, assign roles, performance view | 1.5d | Backend IAM + User API |

### Phase 3: Polish & Scale (Week 7-8)

| Task | Effort | Priority |
|---|---|---|
| Mobile responsiveness (all pages) | 2d | P0 |
| Loading states consistency | 1d | P0 |
| Error messages & validation | 1d | P0 |
| Dark mode support | 1d | P1 |
| Analytics page (charts, export) | 2d | P1 |
| Settings page (user prefs, API config) | 1d | P1 |
| Performance optimization (lazy loading, code splitting) | 1.5d | P1 |
| Documentation (API, component storybook?) | 1d | P2 |

---

## 7. Lưu ý cho prompt tiếp theo

### Prompt 01 — Global State + Common Components

**Nên làm**:
- ✅ Create `AuthContext` (user, isLoading, error states)
- ✅ Create `AppContext` (currentStore, currentUser, filters)
- ✅ Create common components: Button, Card, Badge, Spinner, Modal, Table
- ✅ Create Layout components: AppLayout, Sidebar, Topbar, PageContainer
- ✅ Refactor `App.tsx` routing with Layout wrapper
- ✅ All using TailwindCSS, no external UI library

**Không nên**:
- ❌ Thêm TypeScript strict mode ngay — giữ JSX đơn giản
- ❌ Dùng shadcn/ui hay UI library ngoài (làm nặng bundle)
- ❌ Refactor existing pages (LoginPage, SignUpPage, ResetPasswordPage) ở bước này
- ❌ Thêm test ở bước này — focus code trước

**Files cần tạo**:
```
src/context/
├── AuthContext.tsx
├── AppContext.tsx
└── index.ts

src/components/
├── common/
│   ├── Button.tsx
│   ├── Card.tsx
│   ├── Badge.tsx
│   ├── Modal.tsx
│   ├── Table.tsx
│   ├── Spinner.tsx
│   ├── EmptyState.tsx
│   └── index.ts
│
└── layout/
    ├── AppLayout.tsx
    ├── Sidebar.tsx
    ├── Topbar.tsx
    ├── PageContainer.tsx
    └── index.ts

Refactor:
├── App.tsx          ← Add routing stubs
└── main.tsx         ← Wrap with Context providers
```

### Prompt 02 — Backend Foundation

**Nên làm**:
- ✅ Setup test infrastructure (JUnit 5, Mockito, @SpringBootTest)
- ✅ Create base test class with common setup
- ✅ Write tests for Auth module (login, signup, forgot-password)
- ✅ Setup Flyway V4 migration example

**Files cần tạo**:
```
src/test/java/com/crm/retail/
├── BaseTest.java                    ← Common test setup
├── modules/
│   └── auth/
│       ├── AuthServiceTest.java
│       ├── AuthControllerTest.java
│       └── JwtProviderTest.java
```

### Prompt 03 — Customer Module

**Nên làm**:
- ✅ Implement Customer entity, repository, service, controller
- ✅ API: POST /customers, GET /customers (paginated), GET /customers/{id}, PUT, DELETE
- ✅ Support soft delete
- ✅ Add Specification for advanced filtering
- ✅ Write service & controller tests

**Files cần tạo**:
```
modules/customer/
├── entity/Customer.java
├── repository/CustomerRepository.java
├── service/CustomerService.java
├── service/impl/CustomerServiceImpl.java
├── dto/request/CreateCustomerRequest.java
├── dto/response/CustomerResponse.java
├── mapper/CustomerMapper.java
├── controller/CustomerController.java
├── specification/CustomerSpecification.java
└── constant/CustomerConstants.java
```

### Chung cho tất cả backend prompts:
- ✅ Follow BACKEND_RULES.md strictly
- ✅ ErrorCode enum cho mỗi lỗi
- ✅ ApiSuccessResponse/ApiErrorResponse wrapping
- ✅ UUID cho PK, audit columns (created_at, updated_at)
- ✅ Soft delete support (deleted_at, deleted_by)
- ✅ Mapper cho Entity ↔ DTO conversion
- ✅ Write tests (80%+ coverage target)

---

## 8. Rủi ro và giải pháp

| Rủi ro | Giải pháp | Timeline |
|---|---|---|
| **No test coverage** | Start with Auth tests, then aim 80%+ | Week 1 |
| **N+1 queries** | Code review, use `@EntityGraph`, profile with H2 | Week 3 |
| **Missing pagination** | Add PageRequest to all list endpoints | Week 2 |
| **No API rate limiting** | Add Spring RateLimiter or custom filter | Week 4 |
| **Frontend state chaos** | Implement Context properly, consider Zustand later | Week 1 |
| **CORS issues** | Move config to env, add tests | Week 2 |
| **Mobile UX broken** | Allocate 2d in Phase 3 for responsive design | Week 7 |
| **Performance on large datasets** | Lazy loading, pagination, code splitting | Week 8 |

---

## 9. Success Criteria

### By End of Phase 1 (Week 2)
- ✅ Frontend: Global state (Auth + Chatbot) working
- ✅ Frontend: Common components + Layout complete
- ✅ Frontend: Routing refactored with stubs
- ✅ Both: Test framework setup done
- ✅ No regression on existing auth flow

### By End of Phase 2 (Week 6)
- ✅ Backend: Customer, Catalog, Sales, Promotion modules 80% done
- ✅ Frontend: All main pages (Dashboard, ChatbotMgmt, Documents, Customers, Products, Orders, Promotions) functional
- ✅ Backend: 80%+ test coverage
- ✅ Frontend: No console errors, responsive on tablet

### By End of Phase 3 (Week 8)
- ✅ Frontend: Mobile responsive (375px breakpoint)
- ✅ Both: Error handling consistent
- ✅ Analytics page working
- ✅ Settings page functional
- ✅ Documentation complete
- ✅ Ready for staging deployment

---

## 10. Tech Debt & Future Improvements

| Item | Priority | Timeline |
|---|---|---|
| Upgrade TypeScript strict mode | P1 | After Phase 2 |
| Add Storybook for components | P2 | After Phase 3 |
| Implement Redux/Zustand (if state grows) | P1 | After Phase 2 if needed |
| E2E tests (Cypress / Playwright) | P2 | After Phase 3 |
| API versioning strategy (v2, v3...) | P1 | Before scaling |
| Database indexing strategy | P1 | During Phase 2 |
| Caching strategy (Redis) | P1 | During Phase 2 |
| Logging & monitoring (ELK, New Relic) | P2 | After Phase 3 |
| Docker & Kubernetes setup | P2 | After Phase 3 |
| CI/CD pipeline (GitHub Actions) | P2 | After Phase 3 |

---

## Tóm tắt nhanh

```
HIỆN TẠI:
✅ Backend: Auth + IAM + User modules (complete)
✅ Frontend: Auth pages + forgot-password flow (complete)
✅ Tech: Spring Boot 3.2.5 + React 19 + TypeScript + Tailwind

CẦN LÀM:
❌ Backend: Customer, Catalog, Sales, Promotion, Store modules
❌ Frontend: Layout, Dashboard, Customers, Products, Orders, Promotions, Stores, Staff, Analytics, Settings
❌ Testing: Setup JUnit 5 (backend), Vitest (frontend)
❌ State: Proper Context setup, error boundaries

KHÔNG NÊN:
- Thêm UI library ngoài (shadcn, MUI)
- Refactor lớn giai đoạn sớm
- Cài package không cần thiết
- Làm quá nhiều feature một lúc

BƯỚC TIẾP:
Phase 1: Global state + Common components + Layout (2 weeks)
Phase 2: Customer/Catalog/Sales/Promotion/Store modules (4 weeks)
Phase 3: Polish + Analytics + Settings (2 weeks)

EFFORT ESTIMATE:
Backend: 20-25 days (modules)
Frontend: 18-22 days (pages + components)
Testing: 4-5 days (setup)
Polish: 5-7 days (responsive, optimization)
Total: ~50-60 days (10-12 weeks, 2 senior engineers)
```

---

## Danh sách Prompts Tiếp Theo

| # | Prompt | Owner | Effort |
|---|---|---|---|
| **01** | Global State + Common Components + Layout Refactor | Frontend Lead | 4d |
| **02** | Backend Test Infrastructure + Auth Tests | Backend Lead | 3d |
| **03** | Customer Module (Backend) | Backend | 3d |
| **04** | Catalog Module (Backend) | Backend | 3d |
| **05** | Sales Module (Backend) | Backend | 5d |
| **06** | Promotion + Store Module (Backend) | Backend | 3d |
| **07** | Dashboard Page (Frontend) | Frontend | 2d |
| **08** | Customers Page (Frontend) | Frontend | 2d |
| **09** | Products & Categories Page (Frontend) | Frontend | 2d |
| **10** | Orders & Checkout Page (Frontend) | Frontend | 2.5d |
| **11** | Promotions Page (Frontend) | Frontend | 2.5d |
| **12** | Stores Management Page (Frontend) | Frontend | 1.5d |
| **13** | Staff Management Page (Frontend) | Frontend | 1.5d |
| **14** | Analytics Page (Frontend) | Frontend | 2d |
| **15** | Settings Page (Frontend) | Frontend | 1d |
| **16** | Mobile Responsive Design (Frontend) | Frontend | 2d |
| **17** | Error Handling & Validation (Both) | Both | 1.5d |
| **18** | Dark Mode Support (Frontend) | Frontend | 1d |
| **19** | Performance Optimization (Both) | Both | 2d |
| **20** | Documentation & Deployment (Both) | Both | 2d |

---

**Document**: CLAUDE_REPORT_00_PROJECT_AUDIT.md  
**Date**: 2026-05-09  
**Status**: ✅ Complete  
**Next Step**: Review & approve Phase 1 plan → Start Prompt 01
