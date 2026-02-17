# SchoolFlow - Production-Grade School Management System + LMS

A comprehensive, production-ready School Management System (SMS) integrated with a Learning Management System (LMS), built with the MERN stack, TypeScript, and AI-powered features.

## 🚀 Features

### Core Functionality
- **Role-Based Access Control (RBAC)**: Admin, Teacher, Student, and Parent roles with specific permissions
- **AI-Powered Timetable Generation**: Automated schedule creation using Google Gemini AI
- **AI Exam Generation**: Intelligent MCQ creation with difficulty levels
- **Background Job Processing**: Inngest-powered async tasks for exam grading and report cards
- **Comprehensive Audit Logging**: Track all system activities with user, IP, and timestamp
- **Global Search**: Paginated search across 10,000+ records
- **Email Notifications**: Automated emails for results and report cards

### Security Features
- JWT authentication with HTTP-only secure cookies
- Password hashing with bcrypt
- XSS and CSRF protection
- Activity logging for compliance
- Role-based route protection

### Technical Highlights
- **TypeScript**: Full type safety across frontend and backend
- **MongoDB**: Scalable NoSQL database with efficient pagination
- **React + Vite**: Modern, fast frontend with hot module replacement
- **ShadCN UI**: Beautiful, accessible component library
- **Dark Mode**: System-aware theme switching
- **Docker**: Containerized deployment ready

## 📋 Prerequisites

- Node.js 20+ and npm
- MongoDB 7.0+
- Docker and Docker Compose (optional)
- Google Gemini API key
- Gmail account (for email notifications)

## 🛠️ Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd SchoolFlow
```

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

### 3. Frontend Setup
```bash
cd web
npm install
npm run dev
```

### 4. Environment Configuration
Copy `.env.example` to `.env` and configure:

**Required Variables:**
```env
# Database
MONGO_URI=mongodb://localhost:27017/schoolflow

# Authentication
JWT_SECRET=your_super_secret_key

# AI
GEMINI_API_KEY=your_gemini_api_key

# Email
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password

# Inngest (for production)
INNGEST_EVENT_KEY=your_event_key
INNGEST_SIGNING_KEY=your_signing_key
```

## 🐳 Docker Deployment

### Quick Start
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Production Build
```bash
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

## 📚 API Documentation

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/logout` - Logout
- `GET /api/v1/auth/me` - Get current user

### AI Features
- `POST /api/v1/ai/generate-timetable` - Generate AI timetable
- `POST /api/v1/ai/generate-exam-questions` - Generate exam questions

### Search (Paginated)
- `GET /api/v1/search/users?page=1&limit=20&search=john`
- `GET /api/v1/search/classes?page=1&limit=20`
- `GET /api/v1/search/subjects?page=1&limit=20`

### Pagination Pattern
All search endpoints return:
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1500,
    "totalPages": 75,
    "hasNextPage": true,
    "hasPrevPage": false
  }
}
```

## 🔧 Development

### Backend Structure
```
backend/
├── src/
│   ├── config/          # Database, Inngest config
│   ├── controllers/     # Request handlers
│   ├── middlewares/     # Auth, RBAC, logging
│   ├── models/          # Mongoose schemas
│   ├── routes/          # API routes
│   ├── services/        # AI, email services
│   ├── inngest/         # Background jobs
│   ├── app.ts           # Express app
│   └── server.ts        # Entry point
├── Dockerfile
└── package.json
```

### Frontend Structure
```
web/
├── src/
│   ├── components/      # React components
│   │   ├── ui/          # ShadCN components
│   │   ├── GlobalSearch.tsx
│   │   └── TimetableDisplay.tsx
│   ├── lib/             # Utilities
│   ├── App.tsx          # Main app
│   ├── Layout.tsx       # Role-aware layout
│   └── main.tsx         # Entry point
├── Dockerfile
└── package.json
```

## 📊 Database Schema

### Key Models
- **User**: Multi-role user with metadata field
- **AcademicYear**: School year management
- **Class**: Class with teacher and students
- **Subject**: Subject catalog
- **Exam**: AI-generated exams with questions
- **Result**: Student exam results
- **Timetable**: AI-generated schedules
- **AuditLog**: Activity tracking

## 🔐 Security Best Practices

1. **Environment Variables**: Never commit `.env` files
2. **JWT Secrets**: Use strong, randomly generated keys
3. **MongoDB**: Enable authentication in production
4. **HTTPS**: Always use HTTPS in production
5. **CORS**: Configure allowed origins properly
6. **Rate Limiting**: Implement API rate limiting (recommended)
7. **Input Validation**: All inputs validated with Zod

## 📈 Performance Optimization

### Pagination for Large Datasets
```typescript
// Efficient pagination for 10,000+ records
const skip = (page - 1) * limit;
const users = await User.find(query)
  .skip(skip)
  .limit(limit)
  .lean(); // Use lean() for better performance
```

### Database Indexing
```typescript
// Add indexes for frequently queried fields
UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });
ClassSchema.index({ academicYear: 1 });
```

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd web
npm test
```

## 🚀 Deployment

### Vercel (Frontend)
```bash
cd web
vercel --prod
```

### Railway/Render (Backend)
1. Connect your GitHub repository
2. Set environment variables
3. Deploy

### MongoDB Atlas
1. Create cluster at mongodb.com
2. Get connection string
3. Update MONGO_URI

## 📝 Audit Logging

All write operations (POST, PUT, DELETE) are automatically logged with:
- User ID
- IP Address
- User Agent
- Action type (CREATE, UPDATE, DELETE)
- Resource affected
- Changes made
- Timestamp

View logs:
```typescript
const logs = await AuditLog.find({ user: userId })
  .sort({ createdAt: -1 })
  .limit(100);
```

## 🤖 AI Features Usage

### Generate Timetable
```typescript
POST /api/v1/ai/generate-timetable
{
  "classId": "class123",
  "subjects": ["Math", "Physics", "English"],
  "timeSlots": ["09:00-10:00", "10:00-11:00"]
}
```

### Generate Exam
```typescript
POST /api/v1/ai/generate-exam-questions
{
  "topic": "Algebra",
  "subject": "Mathematics",
  "difficulty": "Medium"
}
```

## 📧 Email Templates

Professional HTML templates included for:
- Exam results
- Report cards
- Welcome emails
- Password resets

## 🐛 Troubleshooting

### MongoDB Connection Issues
```bash
# Check MongoDB is running
mongosh

# Check connection string format
mongodb://[username:password@]host[:port]/database
```

### Inngest Not Working
```bash
# Start Inngest dev server
npx inngest-cli@latest dev
```

### Email Not Sending
1. Enable 2FA on Gmail
2. Generate App Password
3. Use app password in EMAIL_PASS

## 📄 License

MIT License - See LICENSE file

## 👥 Contributors

Built with ❤️ for modern education systems

## 🔗 Links

- [Documentation](docs/)
- [API Reference](docs/api.md)
- [Contributing Guide](CONTRIBUTING.md)
- [Changelog](CHANGELOG.md)

---

**Note**: This is a production-grade system. Ensure all security best practices are followed before deploying to production.
