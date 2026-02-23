# Quick Auth Testing Guide (Windows)

## Test 1: Check Server Health 🏥

Open PowerShell and run:

```powershell
# Test backend is running
Invoke-WebRequest -Uri "http://localhost:5000/api/health" -UseBasicParsing | ConvertTo-Json

# Detailed diagnostics
Invoke-WebRequest -Uri "http://localhost:5000/api/diagnostics" -UseBasicParsing | ConvertTo-Json
```

**Expected output includes:**
- `mongodb: "✓ Connected"`
- `jwtSecret: "✓ Configured"`
- `status: "OK"`

---

## Test 2: Register New User 📝

```powershell
$registerData = @{
    name = "Test User"
    email = "testuser@example.com"
    password = "testpass123"
    role = "farmer"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:5000/api/auth/register" `
  -Method POST `
  -ContentType "application/json" `
  -Body $registerData -UseBasicParsing | ConvertTo-Json
```

**Should return:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "token": "eyJhbGc...",
  "user": {
    "_id": "...",
    "name": "Test User",
    "email": "testuser@example.com",
    "role": "farmer"
  }
}
```

---

## Test 3: Login with Demo User 🔓

```powershell
$loginData = @{
    email = "farmer@demo.com"
    password = "demo123"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
  -Method POST `
  -ContentType "application/json" `
  -Body $loginData -UseBasicParsing | ConvertTo-Json
```

**Should return:**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGc...",
  "user": {
    "_id": "...",
    "name": "Demo Farmer",
    "email": "farmer@demo.com",
    "role": "farmer"
  }
}
```

---

## Test 4: Validation Error (invalid email) ❌

```powershell
$invalidData = @{
    email = "notanemail"
    password = "demo123"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://localhost:5000/api/auth/login" `
  -Method POST `
  -ContentType "application/json" `
  -Body $invalidData -UseBasicParsing -ErrorAction SilentlyContinue
```

**Should return error with validation message:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "param": "email",
      "msg": "Valid email is required"
    }
  ]
}
```

---

## Test 5: Check MongoDB Connection 💾

```powershell
# Check if MongoDB is running
Get-NetTCPConnection -LocalPort 27017 -State Listen -ErrorAction SilentlyContinue

# If nothing shows, MongoDB is not running
# If you see a line, it's running
```

---

## Test 6: Check Created Users in Database 👥

```powershell
# Install MongoDB tools if needed (or use MongoDB Compass)
# Query database with MongoDB shell:

mongosh
use gofarm
db.users.find().pretty()
```

**Should show your seeded and registered users.**

---

## Troubleshooting with Tests

### Test fails with connection refused
```
Problem: "Connection refused" or "ConnectException"
Solution: 
  - Start MongoDB: mongod
  - Or: net start MongoDB
  - Check: Get-NetTCPConnection -LocalPort 27017
```

### Test fails with validation error on valid data
```
Problem: "Valid email is required" even with valid email
Solution:
  - Check your email format carefully
  - Try: "test@example.com" (must include @)
  - Not: "testemail" or "test@."
```

### Test shows "User already exists"
```
Problem: "User already exists with this email"
Solution:
  - Use a different email for registration
  - Or: Run "npm run seed" to clear and reset database
```

### Test shows "Invalid credentials" on login
```
Problem: Login request shows "Invalid credentials"
Solution:
  - Verify email exists (check database)
  - Verify password is correct
  - Use seeded demo user: farmer@demo.com / demo123
  - Try registering a new user first
```

### No response or timeout
```
Problem: Request hangs or times out
Solution:
  - Check backend is running: npm run dev
  - Check port 5000 is not blocked by firewall
  - Check MongoDB is running
  - Restart both servers
```

---

## Automated Test Script (PowerShell)

Create file: `test-auth.ps1`

```powershell
param(
    [string]$Action = "all"
)

$baseUrl = "http://localhost:5000/api"

function Test-Health {
    Write-Host "🏥 Testing Health Check..." -ForegroundColor Green
    try {
        $response = Invoke-WebRequest -Uri "$baseUrl/health" -UseBasicParsing
        $json = $response.Content | ConvertFrom-Json
        Write-Host "✅ Status: $($json.status)"
        Write-Host "✅ MongoDB: $($json.database.mongodb)"
        Write-Host "✅ JWT: $($json.configuration.jwtSecret)"
    } catch {
        Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
    }
}

function Test-Register {
    Write-Host "`n📝 Testing Registration..." -ForegroundColor Green
    try {
        $data = @{
            name = "Test User $(Get-Random)"
            email = "test$(Get-Random)@example.com"
            password = "testpass123"
            role = "farmer"
        } | ConvertTo-Json
        
        $response = Invoke-WebRequest -Uri "$baseUrl/auth/register" `
          -Method POST `
          -ContentType "application/json" `
          -Body $data `
          -UseBasicParsing
        
        $json = $response.Content | ConvertFrom-Json
        Write-Host "✅ Success: $($json.message)"
        Write-Host "✅ User: $($json.user.name)"
        Write-Host "✅ Token received: $($json.token.Substring(0, 20))..."
    } catch {
        Write-Host "❌ Error: $($_.Exception.Response.StatusCode)" -ForegroundColor Red
        Write-Host "$($_.Exception.Message)"
    }
}

function Test-Login {
    Write-Host "`n🔓 Testing Login..." -ForegroundColor Green
    try {
        $data = @{
            email = "farmer@demo.com"
            password = "demo123"
        } | ConvertTo-Json
        
        $response = Invoke-WebRequest -Uri "$baseUrl/auth/login" `
          -Method POST `
          -ContentType "application/json" `
          -Body $data `
          -UseBasicParsing
        
        $json = $response.Content | ConvertFrom-Json
        Write-Host "✅ Success: $($json.message)"
        Write-Host "✅ User: $($json.user.name) ($($json.user.role))"
        Write-Host "✅ Token received: $($json.token.Substring(0, 20))..."
    } catch {
        Write-Host "❌ Error: $($_.Exception.Response.StatusCode)" -ForegroundColor Red
        Write-Host "$($_.Exception.Message)"
    }
}

switch ($Action) {
    "health" { Test-Health }
    "register" { Test-Register }
    "login" { Test-Login }
    "all" { 
        Test-Health
        Test-Register
        Test-Login
    }
    default { 
        Write-Host "Usage: .\test-auth.ps1 [health|register|login|all]"
    }
}
```

**Run it:**
```powershell
.\test-auth.ps1 all
```

---

## Using Postman

1. **Get Postman** from www.postman.com
2. **Create requests for each endpoint:**
   - GET: `http://localhost:5000/api/health`
   - POST: `http://localhost:5000/api/auth/register`
   - POST: `http://localhost:5000/api/auth/login`
3. **Set Headers:** `Content-Type: application/json`
4. **Set Body (JSON):**
   ```json
   {
     "email": "farmer@demo.com",
     "password": "demo123"
   }
   ```
5. **Click Send and check Response**

---

## Visual Studio Code REST Extension

Install "REST Client" extension, then create file: `test-auth.rest`

```rest
### Health Check
GET http://localhost:5000/api/health

### Register
POST http://localhost:5000/api/auth/register
Content-Type: application/json

{
  "name": "Test User",
  "email": "newuser@example.com",
  "password": "testpass123",
  "role": "farmer"
}

### Login
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "farmer@demo.com",
  "password": "demo123"
}
```

**Click "Send Request" link above each endpoint to test**

---

Keep this file handy for quick testing! 🚀
