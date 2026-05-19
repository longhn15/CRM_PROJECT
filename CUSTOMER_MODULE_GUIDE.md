# Customer Module - Implementation Guide

## 📦 What's Been Created

### Backend (crm_be)

#### 1. **Folder Structure**
```
crm_be/src/main/java/com/crm/retail/modules/customer/
├── constant/
│   ├── CustomerStatus.java       (ACTIVE, INACTIVE, SUSPENDED, DELETED)
│   └── CustomerType.java         (INDIVIDUAL, BUSINESS, WHOLESALE)
├── entity/
│   └── Customer.java             (JPA Entity with audit fields)
├── dto/
│   ├── request/
│   │   ├── CreateCustomerRequest.java
│   │   ├── UpdateCustomerRequest.java
│   │   └── CustomerSearchRequest.java
│   └── response/
│       └── CustomerResponse.java
├── repository/
│   └── CustomerRepository.java   (JpaRepository + JpaSpecificationExecutor)
├── specification/
│   └── CustomerSpecification.java (Dynamic query builders)
├── mapper/
│   └── CustomerMapper.java       (Entity ↔ DTO mapping)
├── service/
│   ├── CustomerService.java      (Interface)
│   └── CustomerServiceImpl.java   (Implementation with full CRUD + search)
└── controller/
    └── CustomerController.java   (REST endpoints with @PreAuthorize)
```

#### 2. **Database Migration**
- File: `V6__create_customers_table.sql`
- Tables created: `customers`
- Includes: Indexes on frequently queried columns, foreign keys for audit fields

#### 3. **Endpoints Available**

| Method | Endpoint | Permission | Description |
|--------|----------|-----------|-------------|
| GET | `/api/v1/customers` | CUSTOMER:READ | List customers (with pagination, search, filters) |
| GET | `/api/v1/customers/{id}` | CUSTOMER:READ | Get customer by ID |
| POST | `/api/v1/customers` | CUSTOMER:CREATE | Create new customer |
| PUT | `/api/v1/customers/{id}` | CUSTOMER:UPDATE | Update customer |
| DELETE | `/api/v1/customers/{id}` | CUSTOMER:DELETE | Soft delete customer |
| POST | `/api/v1/customers/{id}/restore` | CUSTOMER:DELETE | Restore deleted customer |
| GET | `/api/v1/customers/check/code/{code}` | CUSTOMER:READ | Check if code exists |
| GET | `/api/v1/customers/check/email/{email}` | CUSTOMER:READ | Check if email exists |

#### 4. **Features Implemented**
- ✅ Full CRUD operations
- ✅ Soft delete (logical delete with `deleted_at` timestamp)
- ✅ Soft restore functionality
- ✅ Search with keywords (name, code, email, phone)
- ✅ Filter by customer type and status
- ✅ Pagination with customizable sorting
- ✅ Audit trail (created_by, updated_by, deleted_by timestamps)
- ✅ Validation with meaningful error messages
- ✅ Duplicate checking (code, email)

---

### Frontend (crm_fe)

#### 1. **New Files Created**

**Types** (`src/types/customer.ts`)
- Customer interface
- CreateCustomerRequest, UpdateCustomerRequest
- CustomerListResponse, CustomerStatistics
- Enums for CustomerStatus, CustomerType

**API Service** (`src/services/customerApi.ts`)
- `customerApi.getAllCustomers()` - List with params
- `customerApi.getCustomerById()` - Get by ID
- `customerApi.createCustomer()` - Create new
- `customerApi.updateCustomer()` - Update
- `customerApi.deleteCustomer()` - Soft delete
- `customerApi.restoreCustomer()` - Restore
- `customerApi.checkCustomerCodeExists()` - Verify code
- `customerApi.checkEmailExists()` - Verify email

**React Query Hooks** (`src/hooks/useCustomer.ts`)
- `useCustomers()` - Get list with caching
- `useCustomer()` - Get single customer
- `useCreateCustomer()` - Create mutation
- `useUpdateCustomer()` - Update mutation
- `useDeleteCustomer()` - Delete mutation
- `useRestoreCustomer()` - Restore mutation
- `useCheckCustomerCodeExists()` - Code validation
- `useCheckEmailExists()` - Email validation
- `useSearchCustomers()` - Search query

#### 2. **Query Keys Already Configured**
- Predefined in `src/services/query/queryKeys.ts`
- Supports caching and invalidation

---

## 🚀 Next Steps

### Phase 1: Add Permissions to Backend
1. **Add Customer permissions to seed data** (if exists)
   - CUSTOMER:READ
   - CUSTOMER:CREATE
   - CUSTOMER:UPDATE
   - CUSTOMER:DELETE

2. **Run migrations**
   ```bash
   cd crm_be
   mvn clean install
   mvn spring-boot:run
   ```
   - Flyway will automatically run V6__create_customers_table.sql

### Phase 2: Test Backend
1. **Start backend server** and test endpoints using Postman or Swagger
2. **Verify permissions** are assigned correctly

### Phase 3: Integrate Frontend
1. **Update CustomerListPage.tsx** to use `useCustomers` hook
2. **Create CustomerForm component** (create/edit form)
3. **Add validation** using `useCheckCustomerCodeExists` and `useCheckEmailExists`
4. **Implement pagination, search, filters**

---

## 📝 Code Examples

### Backend - Create Customer
```java
// Controller
POST /api/v1/customers
{
  "customerCode": "CUST001",
  "fullName": "John Doe",
  "email": "john@example.com",
  "phoneNumber": "+1234567890",
  "customerType": "INDIVIDUAL",
  "address": "123 Main St",
  "city": "New York",
  "province": "NY",
  "country": "USA",
  "postalCode": "10001"
}
```

### Frontend - Fetch Customers
```typescript
const { data: customers, isLoading } = useCustomers({
  keyword: 'John',
  status: 'ACTIVE',
  page: 0,
  size: 20
});
```

---

## 🔐 Required Permissions
To use Customer module, ensure these permissions exist in the database:
- `CUSTOMER:READ`
- `CUSTOMER:CREATE`
- `CUSTOMER:UPDATE`
- `CUSTOMER:DELETE`

These should be assigned to appropriate roles in the IAM system.

---

## 📋 Database Schema

| Column | Type | Notes |
|--------|------|-------|
| id | VARCHAR(36) | UUID, Primary Key |
| customer_code | VARCHAR(50) | UNIQUE, Required |
| full_name | VARCHAR(255) | Required |
| email | VARCHAR(255) | UNIQUE, Optional |
| phone_number | VARCHAR(20) | Optional |
| customer_type | VARCHAR(50) | INDIVIDUAL, BUSINESS, WHOLESALE |
| address | VARCHAR(500) | Optional |
| city, province, country | VARCHAR(100) | Optional |
| status | VARCHAR(50) | ACTIVE, INACTIVE, SUSPENDED, DELETED |
| total_spent | DECIMAL(19,2) | Aggregated from orders |
| total_orders | INT | Aggregated from orders |
| created_at | DATETIME | Audit timestamp |
| updated_at | DATETIME | Audit timestamp |
| deleted_at | DATETIME | Soft delete marker |

---

## ⚠️ Important Notes

1. **Soft Delete Pattern**: Customers are marked as deleted (deleted_at != null) but not removed
2. **Audit Trail**: Every operation tracks who created/updated/deleted
3. **Validation**: Email and customer code are validated for uniqueness
4. **Permissions**: All endpoints require appropriate RBAC permissions
5. **Pagination**: Defaults to 20 items per page
6. **Sorting**: Defaults to created_at DESC

---

**Ready to proceed to the next module (Store, Product, Order, etc.)?**
