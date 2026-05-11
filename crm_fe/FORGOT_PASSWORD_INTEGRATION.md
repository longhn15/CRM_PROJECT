# Forgot Password Flow - Integration Guide

## 📋 Overview

Hệ thống Forgot Password (Reset Password) được kết nối hoàn chỉnh giữa frontend React và backend Spring Boot với flow 3 bước:

1. **Step 1: Verify Account** → Gửi OTP tới email
2. **Step 2: Verify OTP** → Xác minh mã OTP
3. **Step 3: Reset Password** → Đặt lại mật khẩu mới

---

## 🔧 Frontend Architecture

### File Structure
```
src/
├── components/
│   └── Toast.tsx                 ← Toast notification system
├── services/
│   ├── axiosInstance.ts         ← Axios config + interceptors
│   └── authApi.ts               ← Auth API endpoints
├── utils/
│   └── validation.ts            ← Validation & error handling
├── pages/
│   └── ResetPasswordPage.tsx     ← Main reset password UI
└── main.tsx                      ← App with ToastProvider
```

### Key Features

#### 1. **Axios Instance** (`axiosInstance.ts`)
- ✅ Automatic JWT token injection
- ✅ Cookie handling (HttpOnly)
- ✅ Auto token refresh on 401
- ✅ Error handling & interceptors

#### 2. **Auth API Service** (`authApi.ts`)
```typescript
// Step 1: Send OTP
authApi.forgotPassword(email) → { flow: string }

// Step 2: Verify OTP
authApi.verifyOtp(flowId, otp) → void

// Step 3: Reset Password
authApi.resetPassword(flowId, password, confirmPassword) → void
```

#### 3. **Toast Notifications** (`Toast.tsx`)
```typescript
const { addToast } = useToast();

addToast('success', 'Title', 'Message');
addToast('error', 'Title', 'Message');
addToast('warning', 'Title', 'Message');
addToast('info', 'Title', 'Message');
```

#### 4. **Form Validation** 
- ✅ Email format validation
- ✅ OTP format (6 digits only)
- ✅ Password strength meter
- ✅ Password match validation
- ✅ Real-time error messages

---

## 🔐 Flow Sequence

### Step 1: Send OTP
```
User Input: Email
     ↓
[Client] Validate email format
     ↓
POST /api/v1/auth/forgot-password
  { "email": "user@example.com" }
     ↓
[Server] Find user, generate OTP, send email
     ↓
Response: { "flow": "flow_uuid" }
     ↓
[Client] Store flow ID, show OTP input
```

### Step 2: Verify OTP
```
User Input: 6-digit OTP code
     ↓
POST /api/v1/auth/verify-otp?flow=flow_uuid
  { "otp": "123456" }
     ↓
[Server] Validate OTP, mark flow as verified
     ↓
Response: 200 OK
     ↓
[Client] Move to Step 3 (Reset Password)
```

### Step 3: Reset Password
```
User Input: New password + Confirm password
     ↓
[Client] Validate password match & strength
     ↓
POST /api/v1/auth/reset-password?flow=flow_uuid
  { "password": "newPass123", "confirmPassword": "newPass123" }
     ↓
[Server] Update user password, invalidate old tokens
     ↓
Response: 200 OK
     ↓
[Client] Show success toast, redirect to login
```

---

## ⚙️ Configuration

### Environment Variables (`.env.local`)
```
VITE_API_URL=http://localhost:8080/api/v1
```

### For Production
```
VITE_API_URL=https://api.yourdomain.com/api/v1
```

---

## 🚀 How to Use

### 1. Start Backend
```bash
cd crm_be
mvn clean install
mvn spring-boot:run -Dspring-boot.run.arguments="--spring.profiles.active=dev"
```

Backend will run on `http://localhost:8080`

### 2. Start Frontend
```bash
cd crm_fe
npm install
npm run dev
```

Frontend will run on `http://localhost:3000`

### 3. Test Flow
- Navigate to `/reset-password`
- Enter email → Click "Send Code"
- Check backend logs for OTP (or email if configured)
- Enter OTP → Click "Continue"
- Enter new password → Click "Reset Password"
- Redirected to login with success message

---

## 📊 Error Handling

### Frontend Error Types

#### Validation Errors (400)
```json
{
  "status": 400,
  "code": "COMMON_400",
  "message": "Validation failed",
  "errors": {
    "email": "Email không đúng định dạng"
  }
}
```

#### Not Found (404)
```json
{
  "status": 404,
  "code": "USER_001",
  "message": "User not found"
}
```

#### Server Error (500)
```json
{
  "status": 500,
  "code": "COMMON_500",
  "message": "Internal server error"
}
```

### Error Handling in Code
```typescript
try {
  await authApi.forgotPassword(email);
  addToast('success', 'Thành công', 'OTP đã được gửi');
} catch (error: any) {
  const message = error.response?.data?.message || 'Có lỗi xảy ra';
  addToast('error', 'Lỗi', message);
}
```

---

## 🎨 UI/UX Features

### Loading States
- Buttons show loading spinner during API calls
- Inputs are disabled during requests
- "Send Code" button shows "Sent" after success

### Validation Feedback
- Real-time error messages below each field
- Field highlight with red ring on error
- Email auto-validation after typing stops

### Password Strength Meter
- Visual strength indicator (4 levels)
- Dynamic strength calculation based on:
  - Length (8, 12+ chars)
  - Case mix (upper + lower)
  - Numbers
  - Special characters

### Smooth Animations
- Step transitions with Framer Motion
- Smooth fade-in/out effects
- Button scale animations

---

## 🐛 Debugging Tips

### Check API Calls
```typescript
// Open DevTools → Network tab
// Look for POST requests to /auth/forgot-password, /verify-otp, /reset-password
```

### Check Toast Messages
```typescript
// Toast appears in bottom-right corner
// Auto-dismisses after 5 seconds
// Shows error details from server
```

### Check Local Storage
```javascript
// DevTools → Application → Local Storage
localStorage.getItem('accessToken')
localStorage.getItem('refreshToken')
localStorage.getItem('flowId')  // Not stored - kept in state
```

### Backend Logs
```
# Check OTP sent to console (for dev)
# Check token validity
# Check database updates
```

---

## 🔗 API Endpoints

| Endpoint | Method | Auth | Description |
|---|---|---|---|
| `/auth/forgot-password` | POST | ❌ | Send OTP to email |
| `/auth/verify-otp` | POST | ❌ | Verify OTP code |
| `/auth/reset-password` | POST | ❌ | Reset password with flowId |
| `/auth/login` | POST | ❌ | Login (after reset) |

---

## 📝 Best Practices Implemented

✅ **Security**
- No sensitive data in localStorage
- Tokens in memory (access) + HttpOnly Cookie (refresh)
- Automatic token refresh on expiry
- CORS enabled with credentials

✅ **UX/DX**
- Clear error messages
- Loading states with spinners
- Step-by-step progress indicator
- Toast notifications for feedback
- Smooth animations & transitions

✅ **Code Quality**
- TypeScript for type safety
- Separation of concerns (API, UI, utils)
- Custom hooks (useToast)
- Error handling & validation
- Commented code

✅ **Accessibility**
- Semantic HTML
- Form labels
- ARIA attributes ready
- Keyboard navigation support

---

## 🛠️ Troubleshooting

### Issue: CORS Error
**Solution**: Check backend SecurityConfig has CORS enabled for frontend URL

### Issue: OTP not received
**Solution**: Check backend mail configuration, verify SMTP credentials

### Issue: Token not auto-refreshing
**Solution**: Ensure refresh token is in HttpOnly Cookie, check interceptor logic

### Issue: Toast not showing
**Solution**: Verify ToastProvider wraps App in main.tsx

### Issue: API returns 404
**Solution**: Check backend is running on port 8080, VITE_API_URL is correct

---

## 📚 Resources

- [Backend Documentation](../../crm-retail-doc/AI_CONTEXT/AI_CONTEXT.md)
- [API Patterns](../../crm-retail-doc/AI_CONTEXT/API_PATTERNS.md)
- [Error Handling](../../crm-retail-doc/AI_CONTEXT/ERROR_HANDLING.md)
- [Security Rules](../../crm-retail-doc/AI_CONTEXT/SECURITY_RULES.md)

---

**Last Updated**: May 7, 2026  
**Status**: ✅ Production Ready
