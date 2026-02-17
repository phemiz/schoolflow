# 🎓 SchoolFlow - Production-Grade SMS + LMS

## Project Overview

**SchoolFlow** is a comprehensive, production-ready School Management System (SMS) integrated with a Learning Management System (LMS), built with modern technologies and AI-powered features.

---

## 🏗️ Architecture

### Tech Stack
- **Backend**: Node.js + Express + TypeScript
- **Frontend**: React + Vite + TypeScript
- **Database**: MongoDB + Mongoose
- **AI**: Google Gemini API
- **Background Jobs**: Inngest
- **Email**: Nodemailer
- **UI**: Tailwind CSS + ShadCN UI
- **Deployment**: Docker + Docker Compose

### Project Structure
```
SchoolFlow/
├── backend/                    # Node.js Backend
│   ├── src/
│   │   ├── config/            # Database, Inngest config
│   │   ├── controllers/       # Request handlers
│   │   ├── middlewares/       # Auth, RBAC, Activity Logger
│   │   ├── models/            # Mongoose schemas
│   │   ├── routes/            # API routes
│   │   ├── services/          # AI, Email services
│   │   ├── inngest/           # Background jobs
│   │   ├── app.ts             # Express app
│   │   └── server.ts          # Entry point
│   ├── Dockerfile
│   └── package.json
│
├── web/                        # React Frontend
│   ├── src/
│   │   ├── components/        # React components
│   │   │   ├── ui/            # ShadCN components
│   │   │   ├── GlobalSearch.tsx
│   │   │   ├── TimetableDisplay.tsx
│   │   │   └── theme-provider.tsx
│   │   ├── lib/               # Utilities
│   │   ├── App.tsx            # Main app
│   │   ├── Layout.tsx         # Role-aware layout
│   │   └── main.tsx           # Entry point
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── docker-compose.yml          # Container orchestration
├── .env.example                # Environment template
├── .gitignore
├── README.md
├── DEPLOYMENT.md
└── IMPLEMENTATION_CHECKLIST.md
```

---

## ✨ Key Features

### 1. **Authentication & Authorization**
- JWT-based authentication
- HTTP-only secure cookies
- Role-Based Access Control (RBAC)
- 4 roles: Admin, Teacher, Student, Parent
- Password hashing with bcrypt

### 2. **AI-Powered Features**
- **Timetable Generation**: AI creates optimized weekly schedules
- **Exam Question Generation**: AI generates MCQs with difficulty levels
- Academic year and time range selection
- Customizable days of week and time slots

### 3. **Background Job Processing**
- **Exam Grading**: Automatic scoring and grade calculation
- **Report Card Generation**: GPA calculation and aggregation
- **Email Notifications**: Professional HTML templates
- Resilient, step-based execution with Inngest

### 4. **Comprehensive Audit Logging**
- Tracks all write operations (POST, PUT, DELETE)
- Records user ID, IP address, user agent
- Captures before/after changes
- Non-blocking async logging
- Compliance-ready

### 5. **Global Search with Pagination**
- Efficient handling of 10,000+ records
- MongoDB skip/limit pattern
- Search across Users, Classes, Subjects
- Role-based filtering
- Regex search (case-insensitive)

### 6. **LMS Experience**
- Detailed exam results with question breakdown
- Shows student answers vs correct answers
- Visual indicators for correct/incorrect
- Professional email notifications
- Stored feedback for review

### 7. **Modern UI/UX**
- Role-aware sidebar navigation
- Dark/Light mode with system detection
- Responsive design
- ShadCN UI components
- Tailwind CSS styling

### 8. **Production-Ready Deployment**
- Docker containerization
- Docker Compose orchestration
- Nginx reverse proxy
- MongoDB with authentication
- Health checks
- Volume persistence

---

## 🔐 Security Features

1. **Authentication**
   - JWT tokens in HTTP-only cookies
   - Secure cookie flags (httpOnly, sameSite)
   - Password hashing with bcrypt

2. **Authorization**
   - Role-based middleware
   - Route protection
   - Resource-level permissions

3. **Data Protection**
   - Input validation with Zod
   - SQL injection prevention (NoSQL)
   - XSS protection via helmet
   - CORS configuration

4. **Audit Trail**
   - Complete activity logging
   - IP address tracking
   - User agent capture
   - Change history

---

## 📊 Database Models

### Core Models
1. **User** - Multi-role users with metadata
2. **AcademicYear** - School year management
3. **Class** - Classes with teachers and students
4. **Subject** - Subject catalog
5. **Exam** - AI-generated exams
6. **Result** - Student exam results with detailed feedback
7. **Timetable** - AI-generated schedules
8. **AuditLog** - Activity tracking

### Relationships
```
User (Teacher) ──< Class >── User (Students)
Class ──< Timetable >── AcademicYear
Exam ──< Result >── User (Student)
AuditLog >── User
```

---

## 🚀 Quick Start

### Using Docker (Recommended)
```bash
# 1. Clone repository
git clone <repo-url>
cd SchoolFlow

# 2. Configure environment
cp .env.example .env
# Edit .env with your values

# 3. Start services
docker-compose up -d

# 4. Access application
# Frontend: http://localhost:3000
# Backend: http://localhost:5000
# Inngest: http://localhost:8288
```

### Manual Setup
```bash
# Backend
cd backend
npm install
cp .env.example .env
npm run dev

# Frontend (new terminal)
cd web
npm install
npm run dev
```

---

## 🔑 Required API Keys

### 1. Google Gemini API
- Get from: https://makersuite.google.com/app/apikey
- Used for: AI timetable and exam generation
- Variable: `GEMINI_API_KEY`

### 2. Inngest
- Get from: https://www.inngest.com/
- Used for: Background job processing
- Variables: `INNGEST_EVENT_KEY`, `INNGEST_SIGNING_KEY`

### 3. Gmail App Password
- Enable 2FA on Google Account
- Generate at: https://myaccount.google.com/apppasswords
- Used for: Email notifications
- Variables: `EMAIL_USER`, `EMAIL_PASS`

### 4. JWT Secret
- Generate with: `openssl rand -base64 32`
- Used for: Authentication tokens
- Variable: `JWT_SECRET`

---

## 📡 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register user
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/logout` - Logout
- `GET /api/v1/auth/me` - Get current user

### AI Features
- `POST /api/v1/ai/generate-timetable` - Generate timetable
- `POST /api/v1/ai/generate-exam-questions` - Generate exam

### Search (Paginated)
- `GET /api/v1/search/users?page=1&limit=20&search=john&role=Student`
- `GET /api/v1/search/classes?page=1&limit=20&search=math`
- `GET /api/v1/search/subjects?page=1&limit=20&search=physics`

---

## 🎯 Implementation Highlights

### 1. Pagination for 10,000+ Records
```typescript
const skip = (page - 1) * limit;
const [users, total] = await Promise.all([
  User.find(query)
    .skip(skip)
    .limit(limit)
    .lean(), // Better performance
  User.countDocuments(query),
]);
```

### 2. Activity Logging
```typescript
// Automatic via middleware
app.use(activityLogger);

// Manual logging
await logActivity(userId, AuditAction.CREATE, 'Exam', examId, changes, req);
```

### 3. Detailed Exam Results
```typescript
// Stores question-by-question breakdown
{
  questionNumber: 1,
  question: "What is 2+2?",
  studentAnswer: "4",
  correctAnswer: "4",
  isCorrect: true,
  marks: 1,
  maxMarks: 1
}
```

---

## 📈 Performance Optimizations

1. **Database**
   - Indexes on frequently queried fields
   - `.lean()` for read-only operations
   - Connection pooling

2. **API**
   - Pagination for large datasets
   - Async/await patterns
   - Non-blocking logging

3. **Frontend**
   - Code splitting
   - Lazy loading
   - Optimized builds

---

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd web
npm test

# E2E tests
npm run test:e2e
```

---

## 📦 Deployment Platforms

### Recommended Platforms
1. **Frontend**: Vercel, Netlify
2. **Backend**: Railway, Render, Fly.io
3. **Database**: MongoDB Atlas
4. **Background Jobs**: Inngest Cloud

### Environment Variables by Platform
- Set all variables from `.env.example`
- Use platform-specific secret management
- Enable HTTPS in production
- Configure custom domains

---

## 🔧 Maintenance

### Regular Tasks
- [ ] Monitor error logs
- [ ] Review audit logs
- [ ] Backup database
- [ ] Update dependencies
- [ ] Rotate secrets
- [ ] Review performance metrics

### Monitoring
- Set up error tracking (Sentry)
- Configure uptime monitoring
- Monitor database performance
- Track API response times

---

## 📞 Support & Resources

### Documentation
- [README.md](README.md) - Complete guide
- [DEPLOYMENT.md](DEPLOYMENT.md) - Deployment details
- [IMPLEMENTATION_CHECKLIST.md](IMPLEMENTATION_CHECKLIST.md) - Feature status

### Technologies
- [MongoDB Docs](https://docs.mongodb.com/)
- [Express.js](https://expressjs.com/)
- [React](https://react.dev/)
- [Inngest](https://www.inngest.com/docs)
- [Google Gemini](https://ai.google.dev/docs)

---

## 🎓 Learning Outcomes

This project demonstrates:
- ✅ Full-stack TypeScript development
- ✅ RESTful API design
- ✅ Database modeling and optimization
- ✅ Authentication and authorization
- ✅ AI integration
- ✅ Background job processing
- ✅ Email automation
- ✅ Docker containerization
- ✅ Production deployment
- ✅ Security best practices

---

## 📝 License

MIT License - See LICENSE file for details

---

## 🙏 Acknowledgments

Built with modern best practices for educational institutions worldwide.

**Version:** 1.0.0  
**Status:** ✅ Production Ready  
**Last Updated:** February 7, 2026

---

**Ready to deploy!** 🚀
