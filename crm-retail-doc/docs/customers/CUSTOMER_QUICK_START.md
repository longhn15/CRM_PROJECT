# 🚀 Customer Module - Quick Start Guide

## ✅ Completed
- ✅ Backend: Full Customer CRUD API
- ✅ Frontend: API services + React Query hooks
- ✅ Database: Migration file created
- ✅ Types: TypeScript interfaces defined
- ✅ Documentation: Full guide in CUSTOMER_MODULE_GUIDE.md

---

## 🔄 Next Immediate Steps

### Step 1: Add Customer Permissions (5 minutes)

**Option A: Using Backend API** (After running the server)
```bash
POST /api/v1/permissions
{
  "code": "CUSTOMER:READ",
  "name": "Read Customers",
  "description": "View customer list and details",
  "moduleName": "CUSTOMER",
  "resourceName": "Customer",
  "actionName": "READ"
}
```

Repeat for: CUSTOMER:CREATE, CUSTOMER:UPDATE, CUSTOMER:DELETE

**Option B: Using SQL Migration** (Recommended)
Create file: `V7__add_customer_permissions.sql`

```sql
-- Add Customer module if not exists
INSERT INTO modules (id, code, name, description, is_deleted, created_at) 
SELECT UUID(), 'CUSTOMER', 'Customer', 'Customer Management', false, NOW()
WHERE NOT EXISTS (SELECT 1 FROM modules WHERE code = 'CUSTOMER');

-- Add Customer resource if not exists
INSERT INTO resources (id, module_id, code, name, description, is_deleted, created_at)
SELECT UUID(), m.id, 'CUSTOMER', 'Customer', 'Customer Resource', false, NOW()
FROM modules m WHERE m.code = 'CUSTOMER'
AND NOT EXISTS (SELECT 1 FROM resources r WHERE r.code = 'CUSTOMER');

-- Add actions
INSERT INTO actions (id, code, name, description, is_deleted, created_at)
VALUES 
  (UUID(), 'READ', 'Read', 'Read action', false, NOW()),
  (UUID(), 'CREATE', 'Create', 'Create action', false, NOW()),
  (UUID(), 'UPDATE', 'Update', 'Update action', false, NOW()),
  (UUID(), 'DELETE', 'Delete', 'Delete action', false, NOW())
ON DUPLICATE KEY UPDATE id=id;

-- Add permissions
INSERT INTO permissions (id, code, name, description, module_id, resource_id, action_id, is_deleted, created_at)
SELECT 
  UUID(),
  CONCAT('CUSTOMER:', a.code),
  CONCAT('CUSTOMER - ', a.name),
  CONCAT('Permission to ', LOWER(a.code), ' customers'),
  m.id,
  r.id,
  a.id,
  false,
  NOW()
FROM modules m
JOIN resources r ON m.id = r.module_id
JOIN actions a ON a.code IN ('READ', 'CREATE', 'UPDATE', 'DELETE')
WHERE m.code = 'CUSTOMER'
AND r.code = 'CUSTOMER'
AND NOT EXISTS (
  SELECT 1 FROM permissions p 
  WHERE p.code = CONCAT('CUSTOMER:', a.code)
);
```

### Step 2: Run Backend
```bash
cd crm_be
mvn clean install
mvn spring-boot:run
```

After startup, Flyway will:
- Run V6__create_customers_table.sql (creates customers table)
- Run V7__add_customer_permissions.sql (adds permissions if you created it)

### Step 3: Test Backend Endpoints
```bash
# List customers
curl -H "Authorization: Bearer TOKEN" \
  http://localhost:8080/api/v1/customers

# Create customer
curl -X POST \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "customerCode": "CUST001",
    "fullName": "John Doe",
    "email": "john@example.com",
    "customerType": "INDIVIDUAL"
  }' \
  http://localhost:8080/api/v1/customers
```

### Step 4: Integrate Frontend (if ready)
Update the frontend pages to use the new API:

```typescript
// In CustomerListPage.tsx
import { useCustomers, useDeleteCustomer } from '../hooks/useCustomer';

export default function CustomerListPage() {
  const { data, isLoading } = useCustomers({
    page: 0,
    size: 20,
    sortBy: 'createdAt',
    sortDirection: 'DESC'
  });
  
  const deleteCustomer = useDeleteCustomer();
  
  // ... render UI with data
}
```

---

## 📂 Files Created Summary

### Backend
- 🗂️ `crm_be/src/main/java/com/crm/retail/modules/customer/`
  - `entity/Customer.java`
  - `dto/request/*.java`
  - `dto/response/CustomerResponse.java`
  - `repository/CustomerRepository.java`
  - `service/CustomerService.java`
  - `service/CustomerServiceImpl.java`
  - `controller/CustomerController.java`
  - `mapper/CustomerMapper.java`
  - `specification/CustomerSpecification.java`
  - `constant/CustomerStatus.java`
  - `constant/CustomerType.java`

- 📄 `crm_be/src/main/resources/db/migration/V6__create_customers_table.sql`

### Frontend
- 📄 `crm_fe/src/types/customer.ts` (TypeScript interfaces)
- 📄 `crm_fe/src/services/customerApi.ts` (API client)
- 📄 `crm_fe/src/hooks/useCustomer.ts` (React Query hooks)

### Documentation
- 📄 `crm-retail-doc/docs/customers/CUSTOMER_MODULE_GUIDE.md` (Detailed guide)
- 📄 `crm-retail-doc/docs/customers/CUSTOMER_QUICK_START.md` (This file)

---

## ⏱️ Estimated Time for Next Steps
- Add permissions: **5-10 minutes**
- Test backend: **10-15 minutes**
- Integrate frontend: **1-2 hours** (depending on complexity)

---

## 🎯 What's After Customer Module?

Once Customer is done and tested, follow the same pattern for:
1. **Store Module** (1 day)
2. **Product Module** (1-2 days)
3. **Order Module** (1-2 days)
4. **Promotion Module** (1 day)
5. **Analytics Module** (1 day)

Total: **~1 week** for all business modules

---

**Ready to proceed? Check CUSTOMER_MODULE_GUIDE.md for detailed documentation!**
