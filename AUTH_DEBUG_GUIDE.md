# Authentication Debugging Guide

## Issue: Login/Register Failures

I've added comprehensive debugging to help identify the issue. Follow these steps:

## Step 1: Verify MongoDB is Running ✓

```powershell
# Check if MongoDB is running on port 27017
Get-NetTCPConnection -LocalPort 27017 -ErrorAction SilentlyContinue

# If not running, start MongoDB (if installed as service)
# Or run mongod directly
mongod
```

## Step 2: Seed Test Users 🌱

```bash
cd gofarm
npm run seed
```

This creates test users you can use:
- **Farmer**: farmer@demo.com / demo123
- **Retailer**: retailer@demo.com / demo123  
- **Consumer**: consumer@demo.com / demo123

**Expected output:**
```
✅ Connected to MongoDB
🗑️  Clearing existing data...
✅ All collections cleared
👥 Creating Users...
✅ Users created successfully
...
```

## Step 3: Start Backend Server in Terminal 1 📡

```bash
cd gofarm
npm run dev
```

**Watch for these logs:**
```
Environment check:
MONGODB_URI: Loaded ✓
JWT_SECRET: Loaded ✓
NODE_ENV: development

✅ MongoDB Connected Successfully
🚀 Server running on port 5000
```

## Step 4: Start Frontend in Terminal 2 💻

```bash
cd gofarm/client
npm run client
```

**Browser will open at:** http://localhost:3000

## Step 5: Test Registration 📝

1. Go to http://localhost:3000/register
2. Fill in the form:
   - Name: Test User
   - Email: test@example.com
   - Password: test123456 (minimum 6 chars)
   - Role: Select any role
3. Click Register

**Check:**
- ✅ Backend terminal for logs starting with `📝 Register Request`
- ✅ Browser console (F12 → Console tab) for debug logs
- ✅ Browser should show success or error message

## Step 6: Test Login 🔓

1. Go to http://localhost:3000/login
2. Use seeded credentials:
   - Email: farmer@demo.com
   - Password: demo123
3. Click Login

**Check:**
- ✅ Backend terminal for logs starting with `🔓 Login Request`
- ✅ Browser console (F12 → Console tab) for debug logs
- ✅ Should redirect to farmer dashboard

## Step 7: Capture Error Details 🐛

If login/register fails:

### Backend Errors (Terminal):
- Look for logs with `❌ Register Error:` or `❌ Login Error:`
- Copy the full error message and stack trace

### Frontend Errors (Browser Console - F12):
- Look for messages starting with `❌ Login error:` or `❌ Register error:`
- Check the response data
- Copy the full error

### Example Error Scenarios:

**❌ Validation Error:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [{"param": "email", "msg": "Valid email is required"}]
}
```

**❌ Database Error:**
```
MongoError: Connection refused on localhost:27017
```

**❌ Password Mismatch:**
```
🔍 Looking for user: farmer@demo.com
👤 User found
🔐 Checking password...
❌ Password mismatch
```

## Troubleshooting Checklist ✓

- [ ] MongoDB is running on localhost:27017
- [ ] `npm run seed` completed successfully
- [ ] Backend server is running on port 5000
- [ ] Frontend server is running on port 3000
- [ ] No firewall blocking connections
- [ ] .env file has JWT_SECRET set (current: `dev_jwt_secret`)
- [ ] Node modules installed (`npm install` in both gofarm and gofarm/client)

## Common Issues & Solutions

### "Connection refused" or "MongoDB error"
```bash
# Start MongoDB
mongod

# Or if using MongoDB Atlas, check MONGODB_URI in .env
```

### "Cannot find module" errors
```bash
# Reinstall dependencies
npm install
cd client && npm install && cd ..
```

### "Validation failed" errors
- Check if email format is correct (must have @)
- Check if password is at least 6 characters
- Check if role is farmer/retailer/consumer

### "Invalid credentials" on login
- Verify using correct email from seed
- Use password: demo123 (not the name)
- Check if seed script was run

### CORS or network errors
- Ensure backend is running on 5000
- Ensure frontend is running on 3000
- Check browser console for network tab errors

## Debug Mode Logs Explained

**Register Flow:**
- `📝 Register Request - Body:` → Request received
- `✅ User created successfully:` → User saved to DB
- `🔐 Token generated` → JWT created
- Response sent with success

**Login Flow:**
- `🔓 Login Request - Email:` → Request received  
- `🔍 Looking for user:` → Searching database
- `👤 User found:` → User exists in DB
- `🔐 Checking password...` → Password verification step
- `✅ Password match!` → Password correct
- `🎫 Token generated` → JWT created
- Response sent with success

## Next Steps

1. Run through all steps above
2. Capture any errors shown in terminal or browser console
3. Share the error messages with specific context
4. I'll help you fix the issue!

---

**Questions about the debug output?**
- Look at the logs that appear BEFORE the error
- Backend logs show the full request and response flow
- Browser console shows network and authentication issues
