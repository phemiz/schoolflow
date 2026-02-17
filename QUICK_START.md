# 🚀 SchoolFlow Quick Start Guide

## Prerequisites Installed ✅
- Node.js 20+
- npm
- MongoDB (or use Docker)

## 📦 Installation Complete

### Frontend Dependencies
✅ All frontend dependencies installed in `web/` directory

### Backend Dependencies
⚠️ Need to install backend dependencies

---

## 🎯 Next Steps

### 1. Install Backend Dependencies
```powershell
cd backend
npm install
```

### 2. Configure Environment Variables
```powershell
# Copy example environment file
cp .env.example .env

# Edit .env with your values:
# - MONGO_URI (MongoDB connection string)
# - JWT_SECRET (generate with: openssl rand -base64 32)
# - GEMINI_API_KEY (from https://makersuite.google.com/app/apikey)
# - EMAIL_USER and EMAIL_PASS (Gmail app password)
```

### 3. Start MongoDB
```powershell
# Option A: Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:7.0

# Option B: Local MongoDB
# Make sure MongoDB service is running
```

### 4. Start Backend Server
```powershell
cd backend
npm run dev
```
Backend will run on: http://localhost:5000

### 5. Start Frontend (New Terminal)
```powershell
cd web
npm run dev
```
Frontend will run on: http://localhost:3000

### 6. Start Inngest Dev Server (New Terminal)
```powershell
npx inngest-cli@latest dev
```
Inngest dashboard: http://localhost:8288

---

## 🐳 Alternative: Docker Quick Start

### Start Everything with Docker
```powershell
# From project root
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

**Services:**
- Frontend: http://localhost:3000
- Backend: http://localhost:5000
- MongoDB: localhost:27017
- Inngest: http://localhost:8288

---

## 🔑 Required API Keys

### 1. Google Gemini API Key
1. Visit: https://makersuite.google.com/app/apikey
2. Create API key
3. Add to `.env`: `GEMINI_API_KEY=your_key_here`

### 2. Gmail App Password
1. Enable 2FA on your Google Account
2. Visit: https://myaccount.google.com/apppasswords
3. Generate app password for "Mail"
4. Add to `.env`:
   ```
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_16_char_app_password
   ```

### 3. JWT Secret
```powershell
# Generate secure secret
openssl rand -base64 32

# Add to .env
JWT_SECRET=generated_secret_here
```

### 4. Inngest Keys (Optional for Development)
- For local development, Inngest works without keys
- For production, get keys from: https://www.inngest.com/

---

## 📝 Test the Application

### 1. Register a User
```bash
POST http://localhost:5000/api/v1/auth/register
Content-Type: application/json

{
  "firstName": "Admin",
  "lastName": "User",
  "email": "admin@schoolflow.com",
  "password": "Admin123!",
  "role": "Admin"
}
```

### 2. Login
```bash
POST http://localhost:5000/api/v1/auth/login
Content-Type: application/json

{
  "email": "admin@schoolflow.com",
  "password": "Admin123!"
}
```

### 3. Generate AI Timetable
```bash
POST http://localhost:5000/api/v1/ai/generate-timetable
Content-Type: application/json
Cookie: token=your_jwt_token

{
  "classId": "class_id_here",
  "academicYearId": "year_id_here",
  "subjects": ["Mathematics", "Physics", "English"],
  "timeSlots": ["09:00-10:00", "10:00-11:00", "11:00-12:00"],
  "daysOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
}
```

---

## 🎨 Frontend Features

### Access the UI
1. Open: http://localhost:3000
2. You'll see the role-aware dashboard
3. Toggle dark/light mode in the sidebar
4. Use global search to find users

### Change User Role
Edit `web/src/Layout.tsx` line 16:
```typescript
const CURRENT_ROLE = 'Admin'; // Change to 'Teacher', 'Student', or 'Parent'
```

---

## 🔍 Verify Features

### ✅ Audit Logging
```bash
# Make any POST/PUT/DELETE request
# Check MongoDB AuditLog collection
# Should see entries with user, action, IP, etc.
```

### ✅ Pagination
```bash
GET http://localhost:5000/api/v1/search/users?page=1&limit=20&search=admin
```

### ✅ Background Jobs
```bash
# Trigger exam submission
# Check Inngest dashboard at http://localhost:8288
# Verify email was sent
```

---

## 🐛 Troubleshooting

### Backend Won't Start
```powershell
# Check if MongoDB is running
mongosh

# Check if port 5000 is available
netstat -ano | findstr :5000

# Clear node_modules and reinstall
rm -r node_modules
npm install
```

### Frontend Won't Start
```powershell
# Check if port 3000 is available
netstat -ano | findstr :3000

# Clear cache
npm run build
```

### MongoDB Connection Error
```powershell
# Check MONGO_URI in .env
# Format: mongodb://localhost:27017/schoolflow

# For Docker:
# mongodb://admin:admin123@localhost:27017/schoolflow?authSource=admin
```

### Inngest Not Working
```powershell
# Start Inngest dev server
npx inngest-cli@latest dev

# Check if backend is configured
# Verify /api/inngest endpoint exists
```

---

## 📚 Documentation

- **README.md** - Complete project documentation
- **DEPLOYMENT.md** - Production deployment guide
- **IMPLEMENTATION_CHECKLIST.md** - Feature completion status
- **PROJECT_SUMMARY.md** - Architecture overview

---

## 🎯 What's Implemented

### ✅ Backend
- Authentication & Authorization
- AI Timetable Generation
- AI Exam Generation
- Background Job Processing
- Email Notifications
- Audit Logging
- Pagination
- Global Search

### ✅ Frontend
- Role-Aware Layout
- Dark/Light Mode
- Global Search Component
- Timetable Display
- ShadCN UI Components

### ✅ DevOps
- Docker Configuration
- Docker Compose
- Nginx Setup
- Environment Configuration

---

## 🚀 Ready to Code!

Your SchoolFlow application is now set up and ready for development!

**Happy Coding! 🎓**

---

**Need Help?**
- Check the documentation files
- Review the code comments
- Examine the example API requests above
