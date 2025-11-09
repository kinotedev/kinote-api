# Email Verification Guide

Complete guide untuk implementasi email verification flow di Kinote API, termasuk cara kerja dari backend sampai frontend.

## 🎯 Overview

Email verification adalah proses 2-step:
1. **Register** → Backend generate token → Kirim email
2. **Click link** di email → Verify token → Aktifkan akun

## 📊 Flow Diagram

```
┌──────────┐     ┌──────────┐     ┌────────┐     ┌──────────┐
│ Frontend │     │ Backend  │     │  Mail  │     │ Browser  │
│   App    │     │   API    │     │ Service│     │   (Web)  │
└────┬─────┘     └────┬─────┘     └───┬────┘     └────┬─────┘
     │                │                │               │
     │  1. Register   │                │               │
     ├───────────────>│                │               │
     │                │ 2. Create user │               │
     │                │    Generate    │               │
     │                │    token       │               │
     │                │                │               │
     │                │ 3. Send email  │               │
     │                ├───────────────>│               │
     │                │                │               │
     │ 4. Success     │                │  Email sent   │
     │<───────────────┤                │               │
     │                │                │               │
     │            User opens email     │               │
     │            and clicks link      │               │
     │                │                │               │
     │                │                │   5. Open     │
     │                │                │   link in     │
     │                │                │   browser     │
     │                │                │<──────────────┤
     │                │                │               │
     │                │ 6. Frontend    │               │
     │                │    gets token  │               │
     │                │    from URL    │               │
     │                │                │               │
     │                │ 7. POST verify │               │
     │                │    with token  │               │
     │                │<───────────────┼───────────────┤
     │                │ 8. Verify      │               │
     │                │    token       │               │
     │                │    Update user │               │
     │                │                │               │
     │                │ 9. Success     │               │
     │                ├───────────────>│──────────────>│
     │                │                │  Show success │
```

## 🔧 Backend Configuration

### 1. Environment Variables

```env
# Frontend URL (where verification page lives)
FRONTEND_URL=http://localhost:3000

# SMTP Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-gmail-app-password
SMTP_FROM=your-email@gmail.com
```

### 2. Email Service (`mail.service.ts`)

Email link format:
```
${FRONTEND_URL}/verify-email?token=${token}
```

Example:
```
http://localhost:3000/verify-email?token=abc123xyz...
```

### 3. API Endpoints

#### POST /api/auth/register
Register user baru dan kirim verification email.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123!",
  "fullName": "John Doe"
}
```

**Response:**
```json
{
  "message": "Registration successful. Please check your email to verify your account.",
  "userId": "uuid-here"
}
```

#### POST /api/auth/verify-email
Verify email dengan token.

**Request:**
```json
{
  "token": "verification-token-from-email"
}
```

**Response (Success):**
```json
{
  "message": "Email verified successfully",
  "email": "user@example.com"
}
```

**Response (Error):**
```json
{
  "statusCode": 404,
  "message": "Invalid or expired verification token"
}
```

## 💻 Frontend Implementation

### Web (React Example)

#### 1. Register Page

```jsx
// src/pages/Register.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch('http://localhost:3001/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, fullName })
      });

      const data = await response.json();

      if (response.ok) {
        // Show success message
        alert(data.message);
        
        // Redirect to check email page
        navigate('/check-email', { state: { email } });
      } else {
        alert(data.message || 'Registration failed');
      }
    } catch (error) {
      alert('Network error. Please try again.');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        required
      />
      <input
        type="text"
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
        placeholder="Full Name"
      />
      <button type="submit">Register</button>
    </form>
  );
}

export default RegisterPage;
```

#### 2. Check Email Page (Optional)

```jsx
// src/pages/CheckEmail.jsx
import { useLocation } from 'react-router-dom';

function CheckEmailPage() {
  const location = useLocation();
  const email = location.state?.email || '';

  return (
    <div className="check-email-container">
      <div className="icon">📧</div>
      <h2>Check Your Email</h2>
      <p>
        We've sent a verification email to <strong>{email}</strong>
      </p>
      <p>Please click the link in the email to verify your account.</p>
      
      <div className="note">
        <p>Can't find the email?</p>
        <ul>
          <li>Check your spam folder</li>
          <li>Make sure {email} is correct</li>
          <li>Wait a few minutes and check again</li>
        </ul>
      </div>
    </div>
  );
}

export default CheckEmailPage;
```

#### 3. Verify Email Page

```jsx
// src/pages/VerifyEmail.jsx
import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';

function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying'); // verifying | success | error
  const [message, setMessage] = useState('');

  useEffect(() => {
    const token = searchParams.get('token');
    
    if (!token) {
      setStatus('error');
      setMessage('Invalid verification link. No token provided.');
      return;
    }

    verifyEmail(token);
  }, [searchParams]);

  const verifyEmail = async (token) => {
    try {
      setStatus('verifying');

      const response = await fetch('http://localhost:3001/api/auth/verify-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token })
      });

      const data = await response.json();

      if (response.ok) {
        setStatus('success');
        setMessage(data.message || 'Email verified successfully!');
        
        // Redirect to login after 3 seconds
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        setStatus('error');
        setMessage(data.message || 'Verification failed');
      }
    } catch (error) {
      setStatus('error');
      setMessage('Network error. Please try again.');
    }
  };

  return (
    <div className="verify-email-container">
      {status === 'verifying' && (
        <div>
          <div className="spinner">⏳</div>
          <h2>Verifying your email...</h2>
          <p>Please wait a moment</p>
        </div>
      )}

      {status === 'success' && (
        <div>
          <div className="icon">✅</div>
          <h2>Email Verified!</h2>
          <p>{message}</p>
          <p className="redirect-notice">Redirecting to login in 3 seconds...</p>
          <button onClick={() => navigate('/login')}>
            Go to Login Now
          </button>
        </div>
      )}

      {status === 'error' && (
        <div>
          <div className="icon">❌</div>
          <h2>Verification Failed</h2>
          <p>{message}</p>
          <div className="actions">
            <button onClick={() => navigate('/login')}>
              Go to Login
            </button>
            <button onClick={() => navigate('/register')}>
              Register Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default VerifyEmailPage;
```

#### 4. Router Setup

```jsx
// src/App.jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import RegisterPage from './pages/Register';
import CheckEmailPage from './pages/CheckEmail';
import VerifyEmailPage from './pages/VerifyEmail';
import LoginPage from './pages/Login';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/check-email" element={<CheckEmailPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
```

## 📱 Mobile Implementation (React Native)

```javascript
// Register Screen
const handleRegister = async () => {
  const response = await fetch('http://your-api.com/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, fullName })
  });

  const data = await response.json();

  if (response.ok) {
    Alert.alert(
      'Registration Successful',
      'Please check your email to verify your account.',
      [{ text: 'OK', onPress: () => navigation.navigate('CheckEmail') }]
    );
  }
};

// Deep Link Handler (untuk handle link dari email)
import { Linking } from 'react-native';

useEffect(() => {
  const handleUrl = ({ url }) => {
    // Parse URL: yourapp://verify-email?token=xxx
    if (url.includes('/verify-email')) {
      const token = url.split('token=')[1];
      verifyEmailWithToken(token);
    }
  };

  Linking.addEventListener('url', handleUrl);
  
  // Check initial URL
  Linking.getInitialURL().then(url => {
    if (url) handleUrl({ url });
  });

  return () => Linking.removeAllListeners('url');
}, []);

const verifyEmailWithToken = async (token) => {
  const response = await fetch('http://your-api.com/api/auth/verify-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token })
  });

  const data = await response.json();

  if (response.ok) {
    Alert.alert('Success', data.message, [
      { text: 'Login Now', onPress: () => navigation.navigate('Login') }
    ]);
  }
};
```

## 🧪 Testing

### Manual Testing

1. **Register user:**
   ```bash
   curl -X POST http://localhost:3001/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{
       "email": "test@example.com",
       "password": "password123",
       "fullName": "Test User"
     }'
   ```

2. **Get token from database** (karena email belum setup):
   ```bash
   docker-compose -f docker-compose.dev.yml exec mysql \
     mysql -uroot -proot kinote_dev \
     -e "SELECT email, emailVerificationToken FROM users ORDER BY createdAt DESC LIMIT 1;"
   ```

3. **Verify email:**
   ```bash
   curl -X POST http://localhost:3001/api/auth/verify-email \
     -H "Content-Type: application/json" \
     -d '{"token": "token-from-database"}'
   ```

### Testing with Real Email

1. Setup Gmail App Password:
   - Enable 2FA di Google Account
   - Go to https://myaccount.google.com/apppasswords
   - Generate app password untuk "Mail"

2. Update `.env`:
   ```env
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=generated-app-password
   ```

3. Restart app:
   ```bash
   docker-compose -f docker-compose.dev.yml restart app
   ```

4. Register user dengan email kamu

5. Check inbox dan click verification link

## 🎯 Best Practices

### Security

1. **Token expiration**: Token expire setelah 24 jam
2. **One-time use**: Token hanya bisa dipakai sekali
3. **Random token**: Menggunakan crypto random bytes
4. **HTTPS only**: Di production, selalu pakai HTTPS

### User Experience

1. **Clear messaging**: Inform user untuk check email
2. **Resend option**: Provide button untuk resend verification
3. **Spam folder**: Remind user untuk check spam
4. **Success feedback**: Show clear success message setelah verify
5. **Auto redirect**: Redirect ke login setelah verify

### Error Handling

1. **Invalid token**: Show helpful error message
2. **Expired token**: Offer resend verification
3. **Already verified**: Redirect ke login
4. **Network error**: Show retry button

## 🔄 Resend Verification Email

### API Endpoint

```
POST /api/auth/resend-verification
```

**Request:**
```json
{
  "email": "user@example.com"
}
```

### Frontend Implementation

```jsx
const resendVerification = async (email) => {
  const response = await fetch('http://localhost:3001/api/auth/resend-verification', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });

  const data = await response.json();
  
  if (response.ok) {
    alert('Verification email sent! Please check your inbox.');
  }
};
```

## 📚 Related Documentation

- [Multiplatform Integration Guide](./MULTIPLATFORM_GUIDE.md)
- [API Reference](../api/API_REFERENCE.md)
- [Docker Setup Guide](../deployment/DOCKER_GUIDE.md)

---

**Last Updated**: November 6, 2025



