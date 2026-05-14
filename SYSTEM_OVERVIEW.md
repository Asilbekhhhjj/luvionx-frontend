# 🏗️ LUVIONX 7+ - Tizim Ko'rinishi (System Overview)

---

## 📊 Tizim Arxitekturasi

```
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND (React 19)                    │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────────────────────────────────┐   │
│  │              React Router (Navigation)                │   │
│  ├──────────────────────────────────────────────────────┤   │
│  │  Login Page  │  Student  │ Teacher │  Admin  │ Owner  │   │
│  └──────────────────────────────────────────────────────┘   │
│                          │                                   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         AuthContext (Global State Management)         │   │
│  │  - User authentication                               │   │
│  │  - Role-based access control                         │   │
│  │  - LocalStorage persistence                          │   │
│  └──────────────────────────────────────────────────────┘   │
│                          │                                   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │            Components & Business Logic               │   │
│  │  - StudentTestCreator                               │   │
│  │  - Monitoring Dashboard                             │   │
│  │  - User Management                                  │   │
│  │  - Admin Controls                                   │   │
│  └──────────────────────────────────────────────────────┘   │
│                          │                                   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  UI Components (Tailwind CSS + Recharts)             │   │
│  │  - Cards, Forms, Tables                             │   │
│  │  - Charts, Graphs                                   │   │
│  │  - Responsive Layout                                │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ▼
┌─────────────────────────────────────────────────────────────┐
│            BACKEND API (To be implemented)                  │
│  - Node.js/Express or Python/Django or PHP/Laravel        │
│  - RESTful API endpoints                                   │
│  - JWT Authentication                                     │
└─────────────────────────────────────────────────────────────┘
                            ▼
┌─────────────────────────────────────────────────────────────┐
│              DATABASE (To be implemented)                   │
│  - PostgreSQL or MySQL                                    │
│  - 8 tables (Users, Subjects, Tests, Scores, etc)        │
│  - Relationships and Constraints                         │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 Use Case Diagrama

### **Talaba Test Yaratish Flow:**
```
┌─────────┐
│ Talaba  │
└────┬────┘
     │
     ▼ Login
┌──────────────────────┐
│ Student Dashboard    │
└─────────┬────────────┘
     │
     ▼ "Testlar" tabini bosing
┌──────────────────────────────────┐
│ StudentTestCreator Component      │
├──────────────────────────────────┤
│ - Fan tanlash                    │
│ - Mavzu tanlash (1-20)           │
│ - Savol yozish                   │
│ - Javob variantlar (4 ta)        │
│ - To'g'ri javob tanlash          │
│ - Test holatini tekshirish       │
│ (draft, pending, approved)       │
└─────────┬────────────────────────┘
     │
     ▼ Saqlash → LocalStorage
┌──────────────────────────────────┐
│ Test Sohifada Ko'rinadi:          │
│ - Draft tests                    │
│ - Pending tests (ko'rib chiqilmoq)
│ - Approved tests (tasdiqlangan)  │
└──────────────────────────────────┘
```

### **O'qituvchi Test Tasdiqlash Flow:**
```
┌──────────────┐
│ O'qituvchi   │
└────┬─────────┘
     │
     ▼ Login
┌──────────────────────┐
│ Teacher Dashboard    │
└─────────┬────────────┘
     │
     ├─ "📊 Ko'rikchisi" tab
     │  └─ Yaqinda yaratilgan testlarni ko'rish
     │
     ├─ "👥 Talabalar" tab
     │  └─ Student stats, reyiting
     │
     └─ "📈 Monitoring" tab
        ├─ Haftalik dinamika (Line Chart)
        └─ Talabalar reytingi (Bar Chart)
```

### **Admin Foydalanuvchi Boshqaruvi Flow:**
```
┌──────────┐
│ Admin    │
└────┬─────┘
     │
     ▼ Login
┌──────────────────────────┐
│ Admin Dashboard          │
├──────────────────────────┤
│ - Foydalanuvchilar       │
│ - Yangi qo'shish         │
│ - Bloklash/Unlock        │
│ - O'chirish              │
│ - IP-manzil ko'rish      │
│                          │
│ - Login Logları          │
│ - Tizim Sozlamalari      │
└──────────────────────────┘
```

### **Ega Admin Boshqaruvi Flow:**
```
┌──────────┐
│ Ega      │
└────┬─────┘
     │
     ▼ Login
┌──────────────────────────┐
│ Owner Dashboard          │
├──────────────────────────┤
│ - Adminlarni boshqarish  │
│ - Yangi admin qo'shish   │
│ - Adminni bloklash       │
│ - Cheklovelar qo'yish    │
│                          │
│ - Tizim Performance      │
│ - Security Status        │
│ - Backup & Recovery      │
└──────────────────────────┘
```

---

## 📁 Data Flow Diagram

```
Local Browser
    │
    ▼
┌────────────────────┐
│  LocalStorage      │
│  - authToken       │
│  - user object     │
│  - student_tests   │
│  - scores          │
└────────────────────┘
    │
    ▼
┌────────────────────┐
│  React State       │
│  (Context API)     │
│  - user            │
│  - isAuthenticated │
│  - tests[]         │
│  - scores[]        │
└────────────────────┘
    │
    ▼
┌────────────────────┐
│  Components Render │
│  - StudentTestCreator
│  - Dashboards      │
│  - Charts          │
└────────────────────┘
```

---

## 🔐 Authentication Flow

```
1. USER INPUT
   ├─ Username
   ├─ Password
   └─ Role selection (registration)
           │
           ▼
   
2. VALIDATION
   ├─ Check credentials (mock)
   ├─ Get user object
   └─ Create auth token (mock)
           │
           ▼
   
3. STORE
   ├─ localStorage.setItem('authToken', token)
   ├─ localStorage.setItem('user', userObj)
   └─ Context.setUser(userObj)
           │
           ▼
   
4. REDIRECT
   └─ Navigate to /dashboard
           │
           ▼
   
5. SESSION ACTIVE
   ├─ User browsing
   ├─ All actions allowed
   └─ Session maintained
           │
           ▼
   
6. LOGOUT
   ├─ localStorage.removeItem('authToken')
   ├─ localStorage.removeItem('user')
   ├─ Context.setUser(null)
   └─ Navigate to /login
```

---

## 🧪 Test Lifecycle

```
DRAFT STATE
├─ Talaba yaratgan
├─ LocalStorage da saqlangan
├─ Talaba o'zgartirab oladi
└─ Talaba o'chira oladi
     │
     ▼
PENDING STATE
├─ O'qituvchiga ko'rinadi
├─ O'qituvchi tekshiradi
├─ Kommentariya yozadi
└─ Tasdiqlash/Rad etish qaror qiladi
     │
     ├─→ APPROVED
     │   ├─ Test qayta nusxalanmaydi
     │   ├─ Statistikaga kiradi
     │   └─ O'rtacha ballga hisoblanadi
     │
     └─→ REJECTED
         ├─ Talabaga qayta yuboriladi
         ├─ Kommentariya bilan
         └─ Talaba qayta o'zgartirab oladi
```

---

## 🎯 Role-Based Access Control (RBAC)

```
OWNER (👑)
├─ Adminlarni boshqarish
├─ Tizimni konfiguratsiya qilish
├─ System logs ko'rish
├─ Backup & Recovery
└─ Advanced analytics

ADMIN (🔐)
├─ Foydalanuvchilarni boshqarish
├─ Bloklash/Unblock
├─ Login logs ko'rish
├─ IP tracking
└─ System settings

TEACHER (👨‍🏫)
├─ O'ziga biriktirilgan fanlarni ko'rish
├─ Talabalarni monitoring qilish
├─ Testlarni tasdiqlash/rad etish
├─ Statistika ko'rish
└─ Reytinglarni tekshirish

STUDENT (👨‍🎓)
├─ O'ziga biriktirilgan fanlarni ko'rish
├─ Test yaratish (20 mavzu × 10 test)
├─ Profil boshqaruvi
├─ Statistika ko'rish
└─ Reyiting ko'rish
```

---

## 💾 Data Persistence

### **Hozircha (Frontend Only):**
```javascript
localStorage = {
    "authToken": "mock_token_xyz",
    "user": {
        "id": "student-1",
        "username": "student",
        "email": "student@luvionx.com",
        "role": "student"
    },
    "student_tests": [
        {
            "id": "uuid-1",
            "subject_id": "1",
            "topic_number": 5,
            "question": "...",
            "status": "draft"
        }
    ]
}
```

### **Kundalik (Backend bilan):**
```
DATABASE (PostgreSQL/MySQL)
├─ users table
├─ subjects table
├─ subject_teacher table
├─ groups table
├─ student_tests table
├─ student_scores table
├─ admin_restrictions table
└─ logs table
```

---

## 🔄 Component Communication

```
App.tsx (Root)
    │
    ├─── AuthContext (Global Auth State)
    │
    ├─── Router
    │    ├─── /login → Login Component
    │    └─── /dashboard → Conditional Render
    │         ├─── Student Role → StudentDashboard
    │         ├─── Teacher Role → TeacherDashboard
    │         ├─── Admin Role → AdminDashboard
    │         └─── Owner Role → OwnerDashboard
    │
    ├─── StudentDashboard
    │    └─── StudentTestCreator (Child)
    │         └─ Props: selectedSubject, selectedTopic
    │
    ├─── TeacherDashboard
    │    ├─ Hooks: useState, useEffect, useAuth
    │    └─ External: Recharts components
    │
    ├─── AdminDashboard
    │    └─ State management uchun useState
    │
    └─── OwnerDashboard
         └─ State management uchun useState
```

---

## 📈 Performance Metrics

### **Build Time:** ~6 soat
```
✓ 2427 modules transformed
✓ Chunks rendered
✓ Code minified
```

### **Bundle Size:**
```
dist/index.html:  699.87 KB
gzipped:          204.91 KB
```

### **Load Time:**
```
Time to Interactive: ~2-3 seconds
First Contentful Paint: ~1-2 seconds
```

---

## 🔒 Security Architecture

### **Frontend Level:**
```
✅ localStorage qo'llash
✅ Session timeout logic
✅ Input validation
✅ XSS protection (React automatic)
✅ CORS setup readiness
```

### **Backend Level (To implement):**
```
✅ Password hashing (bcrypt)
✅ JWT token generation
✅ Rate limiting
✅ SQL injection prevention
✅ HTTPS enforcement
✅ CORS policy
✅ Security headers
```

---

## 🚀 Deployment Pipeline

```
CODE
 │
 ▼
GIT COMMIT
 │
 ▼
GITHUB (or GitLab/Bitbucket)
 │
 ├─→ CI/CD Pipeline
 │   └─ npm install
 │   └─ npm run build
 │   └─ npm run test (optional)
 │
 ▼
DEPLOYMENT PLATFORM
 ├─ Vercel
 ├─ Netlify
 ├─ GitHub Pages
 ├─ AWS S3 + CloudFront
 ├─ Docker + Server
 └─ Custom VPS
 │
 ▼
PRODUCTION
 ├─ domain.com
 ├─ SSL/HTTPS
 └─ CDN cache
```

---

## 📊 Data Models

### **User Model:**
```
{
    id: string (UUID)
    username: string
    email: string
    role: 'owner' | 'admin' | 'teacher' | 'student'
    avatar: string
    university: string (optional)
    faculty: string (optional)
    direction: string (optional)
    isBlocked: boolean
    createdAt: timestamp
    lastLogin: timestamp
}
```

### **StudentTest Model:**
```
{
    id: string (UUID)
    studentId: string
    subjectId: string
    topicNumber: number (1-20)
    question: string
    options: [
        { id: string, text: string }
    ]
    correctAnswer: string (UUID)
    status: 'draft' | 'pending' | 'approved' | 'rejected'
    createdAt: timestamp
    approvedBy: string (optional)
    teacherComment: string (optional)
}
```

### **Score Model:**
```
{
    id: string (UUID)
    studentId: string
    testId: string
    scoredPoints: number
    totalPoints: number
    percentage: number
    attemptedAt: timestamp
}
```

---

## 🎭 User Journey Maps

### **Talaba Uchun:**
```
Day 1: Register → Login → Explore Dashboard
Day 2: Create 5 tests → Submit for approval
Day 3: See approval status → View statistics
Day 4: More tests → Improve ranking
```

### **O'qituvchi Uchun:**
```
Day 1: Login → Review pending tests
Day 2: Approve/Reject → Add comments
Day 3: Check student progress
Day 4: Generate reports
```

### **Admin Uchun:**
```
Day 1: Add users
Day 2: Monitor system
Day 3: Review logs
Day 4: System maintenance
```

---

## 📞 Integration Points (Frontend → Backend)

```
Authentication
├─ POST /auth/login
├─ POST /auth/register
├─ POST /auth/logout
└─ GET /auth/me

Student Tests
├─ GET /student-tests
├─ POST /student-tests
├─ PUT /student-tests/:id
├─ DELETE /student-tests/:id
├─ PUT /student-tests/:id/approve
└─ PUT /student-tests/:id/reject

Users
├─ GET /users
├─ POST /users
├─ PUT /users/:id
├─ DELETE /users/:id
└─ PUT /users/:id/block

Statistics
├─ GET /teacher/statistics
├─ GET /teacher/students
└─ GET /scores/ranking

Logs
├─ GET /logs
└─ GET /logs/:userId
```

---

## 🎯 System Status Page

```
┌─────────────────────────────────────┐
│    LUVIONX 7+ SYSTEM STATUS         │
├─────────────────────────────────────┤
│ Frontend:      ✅ Online            │
│ Backend:       ⏳ To be connected   │
│ Database:      ⏳ To be connected   │
│ Authentication:✅ MockData          │
│ Tests Creation:✅ Active            │
│ Monitoring:    ✅ Active            │
│ Analytics:     ✅ Charts Working    │
│                                     │
│ Last Updated: 2024-01-25 17:30 UTC  │
└─────────────────────────────────────┘
```

---

**Tizim Arxitekturasi Tayyor!** 🏗️✨

Keyingi qadam: Backend + Database integratsiyasi 🚀
