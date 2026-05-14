# 🎯 LUVIONX-7+ MASTER IMPLEMENTATION GUIDE
## Cursor AI / Windsurf bilan Loyiha Qurish

---

## 🚀 STEP-BY-STEP: AI bilan Professional Loyiha Yaratish

### **PHASE 1: PREPARATION (30 min)**

#### **Step 1.1: Supabase Setup**
```
1. supabase.com ga boring
2. Account + Project yaratish
3. SUPABASE_SETUP_GUIDE.md follow qiling
4. API keys olish
5. .env.local file yaratish

✅ Result: Supabase database ready
```

#### **Step 1.2: Cursor/Windsurf Oching**
```
1. Cursor.sh yoki Windsurf.ai download qiling
2. New project oching (yoki existing)
3. Terminal: npm init -y
```

#### **Step 1.3: Dependencies O'rnatish**
```bash
npm install react@19.2 react-dom@19.2 react-router-dom@6.x
npm install typescript @types/react @types/react-dom
npm install tailwindcss@latest postcss autoprefixer
npm install @supabase/supabase-js zustand react-query
npm install framer-motion recharts zod react-hook-form
npm install lucide-react axios
npm install -D vite @vitejs/plugin-react
```

---

### **PHASE 2: PROJECT STRUCTURE (20 min)**

#### **Step 2.1: Folders Create**

```bash
# Run in project root
mkdir -p src/{api,components/{ui,layout,Dashboard},hooks,context,pages/{auth,owner,admin,teacher,student},utils,types}
```

#### **Step 2.2: AI Prompt Berish**

Cursor Command (Ctrl+K) bosing va quyidagi prompt paste qiling:

```
Create src/api/supabaseClient.ts file with complete Supabase client initialization:
- Import createClient from @supabase/supabase-js
- Initialize with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
- Export supabase instance
- Add error handling for missing env variables
```

AI output beradi → Accept qilish.

#### **Step 2.3: Har bir folder'ga file yaratish**

```
Cursor bilan:
1. Ctrl+K bosing
2. "Create src/components/ui/Button.tsx with:
   - Props: variant, size, loading, disabled, etc
   - Tailwind styling (rounded-3xl, shadow-lg)
   - Glassmorphism effect"
3. Generate → Accept
```

**Repeat for all components:**
- Input.tsx
- Card.tsx
- Modal.tsx
- Table.tsx
- Alert.tsx
- Badge.tsx
- Tabs.tsx

---

### **PHASE 3: AUTHENTICATION (1 hour)**

#### **Step 3.1: AuthContext Yaratish**

```
Prompt:
"Create src/context/AuthContext.tsx:
- User type: id, email, role, full_name, avatar_url, university, faculty
- Context provider with login, logout, register, user state
- useAuth custom hook
- useEffect to check session on mount
- Toast notifications for errors"
```

#### **Step 3.2: Auth API Functions**

```
Prompt:
"Create src/api/auth.ts:
- login(email, password) - Supabase.auth.signInWithPassword
- register(email, password, userData) - signUp + insert to users table
- logout() - signOut
- getCurrentUser() - getSession
- resetPassword(email) - send reset email
- Add proper error handling and typing"
```

#### **Step 3.3: Login Page**

```
Prompt:
"Create src/pages/auth/Login.tsx:
- Email + password form
- Remember me checkbox
- Google OAuth button
- Loading states
- Error messages (red alert)
- Link to register
- Background: gradient or office image
- Responsive (mobile first)
- Use Tailwind + rounded-3xl + shadow effects"
```

#### **Step 3.4: Register Page**

```
Prompt:
"Create src/pages/auth/Register.tsx:
- Multi-step form (3 steps)
- Step 1: Email verification (OTP)
- Step 2: Personal info (name, university, faculty, direction)
- Step 3: Choose role (Student/Teacher/Admin)
- Progress indicator (1/3, 2/3, 3/3)
- Validation (Zod schemas)
- Auto-login after registration"
```

---

### **PHASE 4: DATABASE OPERATIONS (45 min)**

#### **Step 4.1: Users API**

```
Prompt:
"Create src/api/users.ts:
- getUser(userId) - fetch one user
- updateUser(userId, userData) - update profile
- blockUser(userId) - admin function
- deleteUser(userId) - admin function
- getAllUsers() - admin function (paginated)
- searchUsers(query) - search by name/email
- Add proper RLS checks"
```

#### **Step 4.2: Tests API (⭐ UNIQUE)**

```
Prompt:
"Create src/api/tests.ts:
- createTest(studentId, testData) - insert to student_tests table
  Fields: subject_id, topic_number, question, options (JSON), 
  correct_answer, difficulty
- getStudentTests(studentId, filter) - fetch with status filter
- updateTest(testId, data) - edit draft test
- deleteTest(testId) - delete draft test
- approveTest(testId, comment) - teacher approves
- rejectTest(testId, comment) - teacher rejects
- getTestsByStatus(status) - fetch pending/approved tests
- Add pagination (limit 20)
- Add search & filter"
```

#### **Step 4.3: Scores API**

```
Prompt:
"Create src/api/scores.ts:
- createScore(studentId, testId, score) - insert score
- getStudentScores(studentId) - fetch all scores
- getScoreByTest(testId) - fetch test score
- calculateAverage(studentId) - avg score percentage
- getRanking(limit) - top students
- getTrendData(studentId, days) - last 30 days trend"
```

#### **Step 4.4: Logs API**

```
Prompt:
"Create src/api/logs.ts:
- createLog(userId, action, ipAddress, userAgent) - insert log
- getLogs(filters) - fetch with date/user/action filter
- getLoginHistory(userId) - login attempts
- getIPHistory(ipAddress) - all logins from IP
- getSystemHealth() - CPU, memory, database stats"
```

---

### **PHASE 5: HOOKS & UTILITIES (30 min)**

#### **Step 5.1: Custom Hooks**

```
Prompt:
"Create src/hooks/useSupabase.ts:
- useSupabase() - get supabase instance
- useAuth() - get auth context
- useUsers() - CRUD users
- useTests() - CRUD tests
- useScores() - CRUD scores
- useLogs() - fetch logs
- Each hook with loading, error, data states"
```

#### **Step 5.2: Utilities**

```
Prompt:
"Create src/utils/:
- cn.ts - Tailwind classnames merger (clsx)
- validators.ts - Zod schemas for forms
- formatters.ts - date, number formatting
- constants.ts - app constants, colors, sizes
- helpers.ts - utility functions"
```

---

### **PHASE 6: PAGES - OWNER DASHBOARD (45 min)**

#### **Step 6.1: Owner Layout**

```
Prompt:
"Create src/pages/owner/OwnerDashboard.tsx:
- Main layout with Navbar + Sidebar
- Sidebar links: Dashboard, Admin Management, System Settings, Logs
- Top navbar with logo, notifications, user menu
- Responsive (sidebar hidden on mobile, drawer)
- Use Context to get current user
- Redirect if not role='owner'"
```

#### **Step 6.2: Owner Dashboard Main**

```
Prompt:
"Create widgets for Owner Dashboard:
1. System Health Card:
   - Circular gauge (0-100%)
   - Uptime %
   - Response time (ms)
   - Live traffic counter
   - Use recharts for gauge

2. AI Analytics Widget:
   - Alert box (red/yellow)
   - Message: 'Group 472: Attendance drop 15%'
   - Root cause analysis
   - 3-step action plan (generated)
   - 'Schedule maintenance' button

3. Performance Metrics:
   - Line chart: CPU usage (last 24h)
   - Line chart: Memory usage
   - Bar chart: Database queries
   - Live active users counter

4. System Alerts List:
   - Scrollable list
   - Each: severity badge, message, timestamp
   - Action buttons: View, Dismiss
   - Color-coded (red, yellow, blue)

5. Admin Management:
   - Table: ID, Name, Email, Role, Status
   - Buttons: Edit, Block/Unblock, Delete
   - Search + pagination
   - Add new admin form"
```

---

### **PHASE 7: PAGES - ADMIN DASHBOARD (30 min)**

```
Prompt:
"Create src/pages/admin/AdminDashboard.tsx:
- 3 tabs: Users, Logs, Settings
- Tab 1 (Users):
  Table: ID, Name, Email, Role, Status, Actions
  Actions: View, Edit, Block, Delete
  Bulk select + bulk actions
  Pagination (20 per page)
  Search by name/email
  
- Tab 2 (Logs):
  Table: Timestamp, User, Action, IP, Status
  Status: Green (success), Red (failed)
  Filter by date, user, action
  Export to CSV button
  
- Tab 3 (Settings):
  Form fields: System name, max users, max tests
  Email templates selector
  API keys management
  Save button"
```

---

### **PHASE 8: PAGES - TEACHER DASHBOARD (45 min)**

```
Prompt:
"Create src/pages/teacher/TeacherDashboard.tsx:
- 5 tabs: Dashboard, Tests, Students, Analytics, Settings
- Tab 1 (Dashboard):
  Cards: My Students count, Pending Tests count, Class Schedule
  Recent activities list
  
- Tab 2 (Tests):
  List of pending tests
  Each test: student name, subject, date, question preview
  Actions: View full, Approve, Reject, Add comment
  Batch approve/reject
  
- Tab 3 (Students):
  Table: Name, ID, Score, Status
  Click row → student details
  Charts: Progress over time, score distribution
  Export grades button
  
- Tab 4 (Analytics):
  Line chart: Class average (30 days)
  Bar chart: Top 10 students
  Pie chart: Subject distribution
  Heatmap: Student engagement
  
- Tab 5 (Settings):
  My subjects, manage groups
  Notification preferences"
```

---

### **PHASE 9: PAGES - STUDENT DASHBOARD (1 hour)**

#### **Step 9.1: Student Dashboard Main**

```
Prompt:
"Create src/pages/student/StudentDashboard.tsx:
- 6 tabs: Overview, Courses, Test Creator, My Tests, Leaderboard, Profile
- Tab 1 (Overview):
  Welcome message
  'Your Learning Path' progress bar (3-part: not started, ongoing, done)
  Stats cards: Total tests, Approved, Avg score, Rank, Points
  'What to learn next?' recommendation
  
- Tab 2 (Courses):
  List of enrolled subjects
  Each: name, progress bar, completion %
  Click to expand → 20 topics
  Each topic: completion %, tests count
  Color-coded: gray (not started), blue (ongoing), green (done)"
```

#### **Step 9.2: Test Creator Component**

```
Prompt:
"Create src/components/StudentTestCreator.tsx:
- Subject selector (dropdown)
- Topic selector (1-20)
- Form:
  Question input (textarea, min 10 chars)
  4 answer option inputs (draggable)
  Mark correct answer (radio button)
  Difficulty selector (Easy/Medium/Hard)
  Save button (→ status: draft)
  
- Draft tests list below form:
  Columns: Question, Date, Status, Actions
  Actions: Edit, Delete, Submit for approval
  Status badges (draft, pending, approved, rejected)
  
- Use form validation (Zod)"
```

#### **Step 9.3: Other Tabs**

```
Prompt:
"Create remaining tabs for StudentDashboard:
- Tab 3 (My Tests):
  Filter: All, Draft, Pending, Approved, Rejected
  Table with all tests
  Actions: View, Edit (if draft), Delete (if draft)
  Show teacher comments if rejected
  
- Tab 4 (Leaderboard):
  Global ranking (top 100)
  Columns: Rank, Name, Tests, Score, Points
  Your position highlighted
  Filter: My class, my subject, all
  Mini chart: Your score trend
  
- Tab 5 (Profile):
  Avatar (with upload)
  Name, email (read-only)
  University, faculty, direction (editable)
  Bio, social links
  Save button
  Password change link
  
- Tab 6 (Notifications):
  List of all notifications
  Types: Test approved, rejected, new message
  Mark as read, delete
  Filter by type"
```

---

### **PHASE 10: APP ROUTING (15 min)**

```
Prompt:
"Create src/App.tsx with React Router:
- Routes structure:
  / → redirect to /login or /dashboard
  /login → Login page
  /register → Register page
  /dashboard → Main dashboard (role-based render)
  /dashboard/owner → Owner dashboard
  /dashboard/admin → Admin dashboard
  /dashboard/teacher → Teacher dashboard
  /dashboard/student → Student dashboard
  
- ProtectedRoute component:
  Check if authenticated
  Check if correct role
  Redirect to login if not
  
- Layout wrapper: Navbar + Sidebar + Content"
```

---

### **PHASE 11: STYLING & DESIGN (30 min)**

#### **Step 11.1: Tailwind Config**

```
Prompt:
"Configure tailwind.config.js:
- Colors: blue-600 (primary), slate-950 (dark), white (bg)
- Border radius: rounded-3xl default
- Shadows: lg (default), xl (hover)
- Fonts: Inter (sans)
- Dark mode disabled
- Add custom utilities for glassmorphism"
```

#### **Step 11.2: Global Styles**

```
Prompt:
"Create src/index.css:
- @tailwind directives
- Global body styles (font, colors)
- Scrollbar styling
- Custom classes for buttons, cards
- Gradient backgrounds
- Animation keyframes (fadeIn, slideUp)"
```

---

### **PHASE 12: TESTING & DEPLOYMENT (30 min)**

#### **Step 12.1: Local Testing**

```bash
npm run dev
# Test all 4 roles:
# Owner: owner@luvionx.com
# Admin: admin@luvionx.com
# Teacher: teacher@luvionx.com
# Student: student@luvionx.com
```

#### **Step 12.2: Build & Deploy**

```bash
npm run build
# Deploy to Vercel:
npm i -g vercel
vercel --prod
```

---

## 📋 COMPLETE AI PROMPT (Copy-Paste)

```
Sening roling: Sen professional React developer. 
Men uchun LUVIONX-7+ EdTech platformasini qur.

STACK: React 19 + TypeScript + Tailwind CSS + Supabase + Framer Motion
DESIGN: Modern SaaS premium, glassmorphism, rounded-3xl, shadow-lg
DATABASE: PostgreSQL (Supabase)

STRUCTURE:
src/
├── api/ (Supabase CRUD functions)
├── components/ui/ (Button, Input, Card, Modal, Table, etc)
├── components/layout/ (Navbar, Sidebar, Layout)
├── context/ (AuthContext)
├── hooks/ (useAuth, useTests, useUsers, useScores, useLogs)
├── pages/ (auth, owner, admin, teacher, student)
├── utils/ (cn.ts, validators.ts, formatters.ts)
└── types/ (TypeScript interfaces)

PAGES & FEATURES:
1. Login/Register (Email + Google OAuth)
2. Owner Dashboard (System health, AI alerts, admin management)
3. Admin Dashboard (Users, logs, settings)
4. Teacher Dashboard (Test approval, student monitoring, analytics)
5. Student Dashboard (Test creator ⭐, courses, leaderboard, profile)

DATABASE TABLES:
- users (all users)
- subjects (academic subjects)
- student_tests (tests created by students)
- student_scores (scores)
- logs (system logs)

RLS ENABLED ON ALL TABLES.

REQUIREMENTS:
- TypeScript strict mode
- Supabase RLS policies
- Form validation (Zod)
- Error handling
- Loading states
- Responsive design (mobile first)
- Charts (Recharts)
- Real-time updates (optional)
- Professional, clean code

Generate all files according to folder structure.
```

---

## ✅ COMPLETION CHECKLIST

```
SETUP:
[ ] Supabase account created
[ ] Database tables created
[ ] API keys in .env.local
[ ] Dependencies installed

FRONTEND:
[ ] Folder structure created
[ ] All components built
[ ] All API functions done
[ ] All pages working
[ ] Authentication working
[ ] Database connected
[ ] Styling complete
[ ] Responsive design verified

TESTING:
[ ] Login works (all 4 roles)
[ ] Create/read/update/delete operations
[ ] Forms validate correctly
[ ] Charts render
[ ] Mobile responsive
[ ] No console errors

DEPLOYMENT:
[ ] Build successful
[ ] Deployed to Vercel
[ ] Supabase connected
[ ] Environment variables set
[ ] HTTPS working
```

---

## 🎯 EXPECTED TIMELINE

```
With Cursor AI / Windsurf:
├─ Setup: 30 min
├─ Structure: 20 min
├─ Authentication: 1 hour
├─ Database: 45 min
├─ Hooks & Utils: 30 min
├─ Owner Dashboard: 45 min
├─ Admin Dashboard: 30 min
├─ Teacher Dashboard: 45 min
├─ Student Dashboard: 1 hour
├─ Routing: 15 min
├─ Styling: 30 min
└─ Testing & Deploy: 30 min

TOTAL: ~6 hours for FULL working app!
```

---

## 🚀 RESULT

**You get:**
- ✅ Production-ready React app
- ✅ Professional Supabase integration
- ✅ 4 complete dashboards
- ✅ Modern SaaS design
- ✅ Real database
- ✅ Deployed & live

**Status:** READY FOR USERS!

---

**Happy Building!** 🚀✨
