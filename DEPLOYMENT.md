# SchoolFlow Deployment & Production Guide

## 📋 Table of Contents
1. [Environment Variables](#environment-variables)
2. [Pagination Implementation](#pagination-implementation)
3. [Audit Logging](#audit-logging)
4. [Docker Deployment](#docker-deployment)
5. [Production Checklist](#production-checklist)

---

## 🔐 Environment Variables

### Required Variables

#### **Backend (.env)**
```env
# Server
NODE_ENV=production
PORT=5000

# Database
MONGO_URI=mongodb://admin:password@mongodb:27017/schoolflow?authSource=admin

# Authentication
JWT_SECRET=<generate-with-openssl-rand-base64-32>
BCRYPT_SALT=10

# Google Gemini AI
GEMINI_API_KEY=<your-gemini-api-key>
# Get from: https://makersuite.google.com/app/apikey

# Inngest Background Jobs
INNGEST_EVENT_KEY=<your-inngest-event-key>
INNGEST_SIGNING_KEY=<your-inngest-signing-key>
# Get from: https://www.inngest.com/

# Email (NodeMailer)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=<gmail-app-password>
# Generate Gmail App Password:
# 1. Enable 2FA
# 2. Visit: https://myaccount.google.com/apppasswords
# 3. Create password for "Mail"

# CORS
CLIENT_URL=https://schoolflow.yourdomain.com
```

#### **Frontend (web/.env)**
```env
VITE_API_URL=https://api.schoolflow.yourdomain.com/api/v1
```

### Generating Secure Secrets
```bash
# JWT Secret
openssl rand -base64 32

# Or use Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

---

## 📊 Pagination Implementation

### Backend Pattern (MongoDB)

For handling **10,000+ student records** efficiently:

```typescript
// controllers/searchController.ts
export const searchUsers = async (req: Request, res: Response) => {
  const { page = '1', limit = '20', search = '', role } = req.query;

  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const skip = (pageNum - 1) * limitNum;

  // Build query
  const query: any = {};
  if (search) {
    query.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
  }
  if (role) query.role = role;

  // Execute with pagination
  const [users, total] = await Promise.all([
    User.find(query)
      .select('-password')
      .skip(skip)
      .limit(limitNum)
      .sort({ createdAt: -1 })
      .lean(), // Use lean() for better performance
    User.countDocuments(query),
  ]);

  res.json({
    data: users,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum),
      hasNextPage: pageNum < Math.ceil(total / limitNum),
      hasPrevPage: pageNum > 1,
    },
  });
};
```

### Performance Optimization

#### 1. **Database Indexing**
```typescript
// In your models
UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });
UserSchema.index({ firstName: 1, lastName: 1 });
ClassSchema.index({ academicYear: 1 });
ResultSchema.index({ student: 1, exam: 1 });
```

#### 2. **Use `.lean()` for Read-Only Operations**
```typescript
// Faster than returning Mongoose documents
const users = await User.find(query).lean();
```

#### 3. **Limit Projection**
```typescript
// Only select needed fields
const users = await User.find(query)
  .select('firstName lastName email role')
  .lean();
```

### Frontend Usage

```typescript
// React component
const [page, setPage] = useState(1);
const [data, setData] = useState([]);
const [pagination, setPagination] = useState({});

const fetchUsers = async (page: number) => {
  const response = await fetch(
    `/api/v1/search/users?page=${page}&limit=20&search=${searchTerm}`
  );
  const result = await response.json();
  setData(result.data);
  setPagination(result.pagination);
};

// Pagination controls
<button 
  disabled={!pagination.hasPrevPage}
  onClick={() => setPage(page - 1)}
>
  Previous
</button>
<button 
  disabled={!pagination.hasNextPage}
  onClick={() => setPage(page + 1)}
>
  Next
</button>
```

---

## 🔍 Audit Logging

### Implementation

The `activityLogger` middleware automatically tracks all write operations:

```typescript
// middlewares/activityLogger.ts
export const activityLogger = async (req, res, next) => {
  const writeMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];
  
  if (!writeMethods.includes(req.method)) {
    return next();
  }

  // Intercept response
  const originalSend = res.send;
  res.send = function (data) {
    if (res.statusCode >= 200 && res.statusCode < 300) {
      setImmediate(async () => {
        await AuditLog.create({
          user: req.user._id,
          action: determineAction(req.method),
          resource: extractResource(req.path),
          resourceId: extractResourceId(req.path),
          changes: req.body,
          ipAddress: req.ip,
          userAgent: req.get('user-agent'),
        });
      });
    }
    return originalSend.call(this, data);
  };

  next();
};
```

### Audit Log Schema

```typescript
{
  user: ObjectId,           // Who performed the action
  action: 'CREATE' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGOUT',
  resource: String,         // What was affected (e.g., 'User', 'Exam')
  resourceId: ObjectId,     // Specific record ID
  changes: Object,          // What changed
  ipAddress: String,        // Where from
  userAgent: String,        // Client info
  timestamp: Date           // When (auto)
}
```

### Querying Audit Logs

```typescript
// Get user activity
const userLogs = await AuditLog.find({ user: userId })
  .sort({ createdAt: -1 })
  .limit(100);

// Get resource history
const resourceHistory = await AuditLog.find({ 
  resource: 'Exam',
  resourceId: examId 
});

// Security audit
const suspiciousActivity = await AuditLog.find({
  action: 'DELETE',
  createdAt: { $gte: new Date(Date.now() - 24*60*60*1000) }
});
```

---

## 🐳 Docker Deployment

### Quick Start

```bash
# 1. Clone repository
git clone <repo-url>
cd SchoolFlow

# 2. Configure environment
cp .env.example .env
# Edit .env with your values

# 3. Start services
docker-compose up -d

# 4. View logs
docker-compose logs -f

# 5. Stop services
docker-compose down
```

### Production Build

```bash
# Build and start in production mode
docker-compose -f docker-compose.yml up -d --build

# Scale backend
docker-compose up -d --scale backend=3
```

### Docker Commands

```bash
# Rebuild specific service
docker-compose build backend

# Execute commands in container
docker-compose exec backend npm run migrate

# View container stats
docker stats

# Clean up
docker-compose down -v  # Remove volumes
docker system prune -a  # Clean all unused images
```

---

## ✅ Production Checklist

### Security
- [ ] Change all default passwords
- [ ] Use strong JWT_SECRET (32+ characters)
- [ ] Enable MongoDB authentication
- [ ] Use HTTPS (SSL/TLS certificates)
- [ ] Configure CORS properly
- [ ] Enable rate limiting
- [ ] Sanitize user inputs
- [ ] Keep dependencies updated

### Performance
- [ ] Add database indexes
- [ ] Enable MongoDB connection pooling
- [ ] Use Redis for caching (optional)
- [ ] Enable gzip compression
- [ ] Optimize images
- [ ] Use CDN for static assets

### Monitoring
- [ ] Set up error tracking (Sentry)
- [ ] Configure logging (Winston, Morgan)
- [ ] Monitor server metrics
- [ ] Set up uptime monitoring
- [ ] Configure alerts

### Backup
- [ ] Automated database backups
- [ ] Test restore procedures
- [ ] Store backups off-site
- [ ] Document recovery process

### Testing
- [ ] Unit tests passing
- [ ] Integration tests passing
- [ ] Load testing completed
- [ ] Security audit done

---

## 🚀 Deployment Platforms

### Vercel (Frontend)
```bash
cd web
vercel --prod
```

### Railway (Backend + MongoDB)
1. Connect GitHub repository
2. Add environment variables
3. Deploy

### MongoDB Atlas
1. Create cluster
2. Configure network access
3. Get connection string
4. Update MONGO_URI

### Inngest
1. Sign up at inngest.com
2. Create app
3. Get event key and signing key
4. Update environment variables
5. Deploy functions

---

## 📈 Scaling Considerations

### Database
- Use MongoDB Atlas for managed scaling
- Enable sharding for large datasets
- Use read replicas for read-heavy workloads

### Backend
- Use load balancer (Nginx, AWS ALB)
- Horizontal scaling with Docker/Kubernetes
- Implement caching layer (Redis)

### Frontend
- Use CDN (Cloudflare, AWS CloudFront)
- Enable service workers
- Implement code splitting

---

## 🐛 Troubleshooting

### Common Issues

**MongoDB Connection Failed**
```bash
# Check MongoDB is running
docker-compose ps

# Check connection string format
mongodb://[username:password@]host[:port]/database
```

**Inngest Not Processing Jobs**
```bash
# Start Inngest dev server
npx inngest-cli@latest dev

# Check Inngest dashboard
https://app.inngest.com
```

**Email Not Sending**
```bash
# Verify Gmail App Password
# Check EMAIL_USER and EMAIL_PASS in .env
# Ensure 2FA is enabled on Gmail
```

---

## 📞 Support

For issues and questions:
- GitHub Issues: [repository]/issues
- Documentation: [repository]/docs
- Email: support@schoolflow.com

---

**Last Updated:** February 2026
