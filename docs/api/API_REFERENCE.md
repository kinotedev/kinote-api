# API Reference - Kinote Authentication API

Complete API documentation for all authentication endpoints.

**Base URL**: `http://localhost:3000` (local) or your deployed URL  
**Swagger Docs**: `http://localhost:3000/api/docs` (interactive documentation)

---

## Table of Contents

1. [Authentication](#authentication)
2. [Public Endpoints](#public-endpoints)
3. [Protected Endpoints](#protected-endpoints)
4. [Two-Factor Authentication](#two-factor-authentication)
5. [Error Responses](#error-responses)

---

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

Get your token by:

1. Register → Verify Email → Login
2. Copy the `accessToken` from login response
3. Use it in Authorization header

---

## Public Endpoints

### 1. Register User

**Endpoint**: `POST /api/auth/register`

**Description**: Register a new user account. Sends verification email.

**Request Body**:

```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "fullName": "John Doe"
}
```

**Validation Rules**:

- `email`: Must be valid email format with DNS MX record check (like Laravel `email:dns`)
  - RFC 5322 compliant
  - Domain must exist and have MX records
  - Disposable emails blocked (tempmail, guerrillamail, etc.)
  - Auto-normalized (lowercase, trimmed)
- `password`: Minimum 8 characters
- `fullName`: Optional

**Special Behavior**:
- If email exists but is NOT verified → Auto-resend verification email
- If email exists and IS verified → Return error (400)

**Success Response** (201 Created):

```json
{
  "message": "Registration successful. Please check your email to verify your account.",
  "userId": "550e8400-e29b-41d4-a716-446655440000"
}
```

**Error Responses**:

- `409 Conflict`: Email already exists
- `400 Bad Request`: Invalid input data

**Example (cURL)**:

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!",
    "fullName": "Test User"
  }'
```

---

### 2. Verify Email

**Endpoint**: `POST /api/auth/verify-email`

**Description**: Verify email address using token from email.

**Request Body**:

```json
{
  "token": "your-verification-token-from-email"
}
```

**Success Response** (200 OK):

```json
{
  "message": "Email verified successfully",
  "email": "user@example.com"
}
```

**Error Responses**:

- `404 Not Found`: Invalid or expired token

**Example (cURL)**:

```bash
curl -X POST http://localhost:3000/api/auth/verify-email \
  -H "Content-Type: application/json" \
  -d '{"token": "abc123def456"}'
```

---

### 3. Resend Verification Email

**Endpoint**: `POST /api/auth/resend-verification`

**Description**: Resend email verification if user didn't receive it. Can also register again with same email if not verified.

**Request Body**:

```json
{
  "email": "user@example.com"
}
```

**Success Response** (200 OK):

```json
{
  "message": "Verification email sent. Please check your email to verify your account.",
  "email": "user@example.com"
}
```

**Error Responses**:

- `404 Not Found`: User not found
- `400 Bad Request`: Email already verified

**Example (cURL)**:

```bash
curl -X POST http://localhost:3000/api/auth/resend-verification \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com"}'
```

---

### 4. Login

**Endpoint**: `POST /api/auth/login`

**Description**: Login with email and password. Returns JWT token or 2FA challenge.

**Request Body**:

```json
{
  "email": "user@example.com",
  "password": "SecurePass123!"
}
```

**Success Response - Without 2FA** (200 OK):

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "fullName": "John Doe"
  }
}
```

**Success Response - With 2FA Enabled** (200 OK):

```json
{
  "requires2FA": true,
  "method": "totp",
  "tempToken": "temp-token-for-2fa-verification",
  "message": "Please enter your authenticator code"
}
```

For email-based 2FA, the `method` will be `"email"` and a code will be sent to user's email.

**Error Responses**:

- `401 Unauthorized`: Invalid credentials
- `401 Unauthorized`: Email not verified yet
- `400 Bad Request`: Invalid input data

**Example (cURL)**:

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!"
  }'
```

---

### 5. Verify 2FA Code

**Endpoint**: `POST /api/auth/verify-2fa`

**Description**: Verify 2FA code to complete login process.

**Request Body**:

```json
{
  "code": "123456",
  "tempToken": "temp-token-from-login-response"
}
```

**Success Response** (200 OK):

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "fullName": "John Doe"
  }
}
```

**Error Responses**:

- `401 Unauthorized`: Invalid or expired code
- `401 Unauthorized`: Invalid temp token

**Example (cURL)**:

```bash
curl -X POST http://localhost:3000/api/auth/verify-2fa \
  -H "Content-Type: application/json" \
  -d '{
    "code": "123456",
    "tempToken": "your-temp-token"
  }'
```

---

### 6. Forgot Password

**Endpoint**: `POST /api/auth/forgot-password`

**Description**: Request password reset link via email.

**Request Body**:

```json
{
  "email": "user@example.com"
}
```

**Success Response** (200 OK):

```json
{
  "message": "If the email exists, a password reset link has been sent"
}
```

**Note**: For security, response is same whether email exists or not.

**Example (cURL)**:

```bash
curl -X POST http://localhost:3000/api/auth/forgot-password \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com"}'
```

---

### 7. Reset Password

**Endpoint**: `POST /api/auth/reset-password`

**Description**: Reset password using token from email.

**Request Body**:

```json
{
  "token": "reset-token-from-email",
  "newPassword": "NewSecurePass456!"
}
```

**Validation Rules**:

- `newPassword`: Minimum 8 characters

**Success Response** (200 OK):

```json
{
  "message": "Password reset successful",
  "email": "user@example.com"
}
```

**Error Responses**:

- `404 Not Found`: Invalid or expired token
- `400 Bad Request`: Password too weak

**Example (cURL)**:

```bash
curl -X POST http://localhost:3000/api/auth/reset-password \
  -H "Content-Type: application/json" \
  -d '{
    "token": "reset-token-here",
    "newPassword": "NewSecurePass456!"
  }'
```

---

## Protected Endpoints

All endpoints below require authentication. Include JWT token in header:

```
Authorization: Bearer your-jwt-token-here
```

### 7. Get Current User Profile

**Endpoint**: `GET /api/auth/me`

**Description**: Get authenticated user's profile information.

**Headers**:

```
Authorization: Bearer <jwt-token>
```

**Success Response** (200 OK):

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "user@example.com",
  "fullName": "John Doe",
  "isEmailVerified": true,
  "twoFactorEnabled": true,
  "twoFactorMethod": "totp",
  "createdAt": "2024-01-01T00:00:00.000Z"
}
```

**Error Responses**:

- `401 Unauthorized`: Invalid or expired token
- `404 Not Found`: User not found

**Example (cURL)**:

```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer your-jwt-token"
```

---

## Two-Factor Authentication

### 8. Generate TOTP Secret

**Endpoint**: `POST /api/auth/2fa/generate-totp`

**Description**: Generate TOTP secret and QR code for authenticator apps (Google Authenticator, Authy, etc.).

**Headers**:

```
Authorization: Bearer <jwt-token>
```

**Success Response** (200 OK):

```json
{
  "secret": "JBSWY3DPEHPK3PXP",
  "qrCode": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAA...",
  "message": "Scan this QR code with your authenticator app"
}
```

**How to use**:

1. Call this endpoint
2. Scan the QR code with your authenticator app
3. Or manually enter the `secret` in your app
4. Get the 6-digit code from app
5. Call enable-totp endpoint with the code

**Example (cURL)**:

```bash
curl -X POST http://localhost:3000/api/auth/2fa/generate-totp \
  -H "Authorization: Bearer your-jwt-token"
```

---

### 9. Enable TOTP 2FA

**Endpoint**: `POST /api/auth/2fa/enable-totp`

**Description**: Verify TOTP code and enable TOTP 2FA.

**Headers**:

```
Authorization: Bearer <jwt-token>
```

**Request Body**:

```json
{
  "secret": "JBSWY3DPEHPK3PXP",
  "code": "123456"
}
```

**Parameters**:

- `secret`: The secret from generate-totp endpoint
- `code`: 6-digit code from your authenticator app

**Success Response** (200 OK):

```json
{
  "message": "TOTP 2FA enabled successfully"
}
```

**Error Responses**:

- `400 Bad Request`: Invalid verification code
- `401 Unauthorized`: Invalid token

**Example (cURL)**:

```bash
curl -X POST http://localhost:3000/api/auth/2fa/enable-totp \
  -H "Authorization: Bearer your-jwt-token" \
  -H "Content-Type: application/json" \
  -d '{
    "secret": "JBSWY3DPEHPK3PXP",
    "code": "123456"
  }'
```

---

### 10. Enable Email 2FA

**Endpoint**: `POST /api/auth/2fa/enable-email`

**Description**: Enable email-based 2FA (OTP sent via email).

**Headers**:

```
Authorization: Bearer <jwt-token>
```

**Success Response** (200 OK):

```json
{
  "message": "Email-based 2FA enabled successfully"
}
```

**How it works**:

- When you login, a 6-digit code is sent to your email
- Enter that code to complete login

**Example (cURL)**:

```bash
curl -X POST http://localhost:3000/api/auth/2fa/enable-email \
  -H "Authorization: Bearer your-jwt-token"
```

---

### 11. Disable 2FA

**Endpoint**: `POST /api/auth/2fa/disable`

**Description**: Disable two-factor authentication (requires password confirmation).

**Headers**:

```
Authorization: Bearer <jwt-token>
```

**Request Body**:

```json
{
  "password": "CurrentPassword123!"
}
```

**Success Response** (200 OK):

```json
{
  "message": "2FA disabled successfully"
}
```

**Error Responses**:

- `401 Unauthorized`: Invalid password
- `401 Unauthorized`: Invalid token

**Example (cURL)**:

```bash
curl -X POST http://localhost:3000/api/auth/2fa/disable \
  -H "Authorization: Bearer your-jwt-token" \
  -H "Content-Type: application/json" \
  -d '{"password": "CurrentPassword123!"}'
```

---

## Error Responses

All error responses follow this format:

```json
{
  "statusCode": 400,
  "message": "Error message or array of validation errors",
  "error": "Bad Request"
}
```

### Common Status Codes

| Status Code | Meaning               | When It Occurs                           |
| ----------- | --------------------- | ---------------------------------------- |
| 200         | OK                    | Request successful                       |
| 201         | Created               | Resource created (e.g., user registered) |
| 400         | Bad Request           | Invalid input data                       |
| 401         | Unauthorized          | Invalid credentials or token             |
| 404         | Not Found             | Resource not found                       |
| 409         | Conflict              | Resource already exists (e.g., email)    |
| 500         | Internal Server Error | Server error                             |

### Validation Errors

When input validation fails:

```json
{
  "statusCode": 400,
  "message": [
    "email must be an email",
    "password must be longer than or equal to 8 characters"
  ],
  "error": "Bad Request"
}
```

---

## Authentication Flow Examples

### Flow 1: Basic Registration and Login

```
1. POST /api/auth/register
   → Receive: { "message": "...", "userId": "..." }

2. Check email for verification link
   → Click link or copy token

3. POST /api/auth/verify-email
   → Receive: { "message": "Email verified successfully" }

4. POST /api/auth/login
   → Receive: { "accessToken": "...", "user": {...} }

5. Use accessToken for protected routes
```

### Flow 2: Login with 2FA

```
1. POST /api/auth/login
   → Receive: {
       "requires2FA": true,
       "method": "totp",
       "tempToken": "..."
     }

2. Get code from authenticator app (or email)

3. POST /api/auth/verify-2fa
   → Receive: { "accessToken": "...", "user": {...} }

4. Use accessToken for protected routes
```

### Flow 3: Enable TOTP 2FA

```
1. POST /api/auth/login (get accessToken)

2. POST /api/auth/2fa/generate-totp
   → Receive: { "secret": "...", "qrCode": "..." }

3. Scan QR code with Google Authenticator

4. Get 6-digit code from app

5. POST /api/auth/2fa/enable-totp
   → Receive: { "message": "TOTP 2FA enabled successfully" }

6. Next login will require 2FA code
```

### Flow 4: Password Reset

```
1. POST /api/auth/forgot-password
   → Receive: { "message": "..." }

2. Check email for reset link
   → Copy token from email

3. POST /api/auth/reset-password
   → Receive: { "message": "Password reset successful" }

4. POST /api/auth/login (with new password)
```

---

## Rate Limiting

Currently not implemented. Recommended for production:

- Public endpoints: 10 requests/minute per IP
- Protected endpoints: 60 requests/minute per user
- Login attempts: 5 attempts per 15 minutes

---

## CORS

CORS is enabled for all origins in development.

For production, configure specific origins in `src/main.ts`:

```typescript
app.enableCors({
  origin: ['https://yourdomain.com'],
  credentials: true,
});
```

---

## Testing

### Using Swagger UI

1. Open: http://localhost:3000/api/docs
2. Test endpoints interactively
3. Click "Authorize" to add Bearer token
4. Try out each endpoint

### Using cURL

See examples in each endpoint section above.

### Using Postman

1. Import endpoints manually
2. Set environment variable for `baseUrl`
3. Set environment variable for `accessToken`
4. Use `{{baseUrl}}` and `{{accessToken}}` in requests

---

## Security Best Practices

### For Clients

1. **Store JWT securely**:
   - Web: HttpOnly cookies (preferred) or localStorage
   - Mobile: Secure storage (Keychain/KeyStore)
   - Desktop: Encrypted storage

2. **Always use HTTPS** in production

3. **Don't expose tokens**:
   - Never log tokens
   - Don't send in URL parameters
   - Use Authorization header

4. **Handle token expiration**:
   - Check for 401 errors
   - Redirect to login
   - Implement refresh token flow (future enhancement)

5. **Validate inputs** before sending to API

### Token Lifetime

- JWT tokens expire after 7 days (configurable)
- Email verification tokens expire after 24 hours
- Password reset tokens expire after 1 hour
- 2FA temp tokens expire after 10 minutes
- Email OTP codes expire after 10 minutes

---

## Webhook Events (Future)

Planned webhook events for integration:

- `user.registered` - New user registration
- `user.verified` - Email verification completed
- `user.login` - Successful login
- `2fa.enabled` - 2FA enabled
- `2fa.disabled` - 2FA disabled
- `password.reset` - Password reset completed

---

## API Versioning (Future)

Future API versions will use URL versioning:

- v1: `/api/auth/...` (current)
- v2: `/v2/api/auth/...` (future)

---

## Support

- **Swagger UI**: http://localhost:3000/api/docs
- **Setup Guide**: [SETUP.md](./SETUP.md)
- **Deployment Guide**: [DEPLOYMENT.md](./DEPLOYMENT.md)
- **Testing Guide**: [TESTING_GUIDE.md](./TESTING_GUIDE.md)

